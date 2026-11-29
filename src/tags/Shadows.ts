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
    new TagGroupEntry(STR_TagGroups.Shadows)
        .SetDescription(
`
The Shadows group contains scopes for the shadow mapping system: frustum computation, caster gathering, culling,
atlas management, and rendering.
Shadow work runs on the main thread (preparation) and worker threads (culling, rendering).
`
        )
)



builder.AddTagToken(
    new TagTokenEntry("ShadowMapSystem::updatePrepare")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(10079282))
        .SetDescription(
`
Top-level shadow system update — prepares all shadow maps for the current frame.

Updates the frame's shadow distance parameters and the sun and terrain light descriptors
(direction, distance, softness). Atlas allocation, frustum building,
culling, and rendering happen in separate scopes later in the frame.

**Performance notes:** If consistently wide, the scene has too many shadow-casting lights or too many shadow casters.
Parts cast shadows regardless of transparency, under the assumption they may contain decals.
Shadow recalculation is reduced or skipped at lower graphics quality levels.

**What game creators can do:**
- Reduce the number of lights with \`Shadows = true\`
- Increase \`Lighting.ShadowSoftness\` to reduce resolution needs
- Reduce \`Lighting.ShadowDistance\` to limit shadow range
- Use fewer shadow-casting PointLights/SpotLights (they each need 6/1 shadow maps)
`
        )
)



builder.AddTagToken(
    new TagTokenEntry("ShadowObjectDirectional")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(13467442))
        .SetDescription(
`
Updates the directional light (sun) shadow cascades.

Computes cascade frustums and updates shadow maps for the sun.
Multiple cascades provide detail close to the camera and coverage far away.

**Performance notes:** Directional shadows are the most common and often the most expensive shadow type.
Cost depends on cascade count, resolution, and caster count.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("ShadowObjectPoint")
        .WithGroup(STR_TagGroups.Shadows)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Updates a point light shadow map (6-face cube map).

Point lights require rendering the scene 6 times (one per cube face) for omnidirectional shadows.

**Performance notes:** Very expensive — 6× the cost of a single shadow map. Limit point light shadows.

**What game creators can do:**
- Use SpotLights instead of PointLights where possible (1 map vs 6)
- Reduce point light shadow range
- Limit the number of shadow-casting PointLights to 1-2
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("ShadowObjectSpot")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(2321294))
        .SetDescription(
`
Updates a spot light shadow map (single frustum).

Spot lights only need one shadow map (a single frustum projection).

**Performance notes:** Cheapest local light shadow type. One frustum, one render pass.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("buildFrustums")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(13467442))
        .SetDescription(
`
Computes and merges shadow frustums for cascade shadow maps.

Determines the view volume each cascade covers, accounting for camera position and shadow distance.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("TerrainShadow::updateFrustums")
        .WithGroup(STR_TagGroups.Shadows)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("buildFrustums")
)
builder.AddTagToken(
    new TagTokenEntry("Merge frustums")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(10040013))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("buildFrustums")
)


builder.AddTagToken(
    new TagTokenEntry("allocateAndBuildViewports")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(7029286))
        .SetDescription(
`
Allocates atlas viewport space for each shadow map and spawns parallel culling jobs.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("allocateDispatchViewsSpawnCullJobs")
        .WithGroup(STR_TagGroups.Shadows)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("allocateAndBuildViewports")
)


builder.AddTagToken(
    new TagTokenEntry("invalidatePerformCascades")
        .WithGroup(STR_TagGroups.Shadows)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Marks shadow data as invalid when lights or geometry change, triggering re-render.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("invalidatePerformLights")
        .WithGroup(STR_TagGroups.Shadows)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("invalidatePerformCascades")
)

builder.AddTagToken(
    new TagTokenEntry("tiledScrollAtlasChart")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(2330147))
        .SetDescription(
`
Scrolls the shadow atlas when the camera moves — reuses existing shadow data where possible.

The shadow atlas uses tiled scrolling to avoid re-rendering the entire shadow map when the camera moves slightly.

**Performance notes:** Efficient reuse mechanism. Only new regions need rendering.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Get shadow casters")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(11904578))
        .SetDescription(
`
Gathers all objects that cast shadows within the shadow frustum.

Queries the scene's spatial structures to find objects that are within shadow-casting range.

**Performance notes:** O(objects in range). Large shadow distances with many objects increase cost.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("getPotentialShadowCasters")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(13612347))
        .AsAliasOf("Get shadow casters")
)

// Filter cascade casters / Sort cascade casters / Fill casters / Fill tiled casters
builder.AddTagToken(
    new TagTokenEntry("Filter cascade casters")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(12088115))
        .SetDescription(
`
Filters, sorts, and fills the caster list for each cascade —
determines which objects to render into each cascade's shadow map.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("Sort cascade casters")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(32767))
        .AsAliasOf("Filter cascade casters")
)
builder.AddTagToken(
    new TagTokenEntry("Fill casters")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(13382297))
        .AsAliasOf("Filter cascade casters")
)
builder.AddTagToken(
    new TagTokenEntry("Fill tiled casters")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(10461023))
        .AsAliasOf("Filter cascade casters")
)

builder.AddTagToken(
    new TagTokenEntry("buildVisibleShadowObjectsList")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(2330147))
        .SetDescription(
`
Builds the list of shadow-casting lights that are actually visible,
then priority-sorts them (nested 'Priority sort' scope) so nearer/larger lights are updated first.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("Perform culling")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(7029286))
        .SetDescription(
`
**Culls shadow casters against the shadow frustum — determines which actually contribute to shadows.**

Multiple culling phases: broad spatial culling followed by precise per-object culling.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("Precise culling")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(14390128))
        .AsAliasOf("Perform culling")
)
builder.AddTagToken(
    new TagTokenEntry("Spatial culling")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(5855659))
        .AsAliasOf("Perform culling")
)

builder.AddTagToken(
    new TagTokenEntry("ShadowCullJob")
        .WithGroup(STR_TagGroups.Shadows)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Worker thread shadow culling job — tests objects against shadow frustums in parallel.

**Performance notes:** Runs on worker threads. Cost proportional to caster count.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("TileClassification")
        .WithGroup(STR_TagGroups.Shadows)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Computes, per shadow caster, which atlas tiles the caster overlaps (tile coverage bitmasks).
The re-render-vs-reuse decision happens later in 'Fill tiled casters'.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("Shadows_depthPass")
        .WithDisplayName("depthPass")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(14408560))
        .SetDescription(
`
Renders objects into the shadow map depth buffer.

The actual shadow rendering pass — draws geometry from the light's perspective to generate depth.

**Performance notes:** Cost proportional to caster triangle count × shadow resolution.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("Shadows_depthCachePass")
        .WithDisplayName("depthCachePass")
        .WithGroup(STR_TagGroups.Shadows)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("Shadows_depthPass")
)

builder.AddTagToken(
    new TagTokenEntry("Shadows_dispatchView")
        .WithDisplayName("dispatchView")
        .WithGroup(STR_TagGroups.Shadows)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Dispatches one shadow view's render commands to the GPU.
`
        )
)


const label_renderShadowQueue_report = makeLabelName("renderShadowQueue_report")
builder.AddGenericTagEntries([
        new TagLabel(label_renderShadowQueue_report)
                .SetDescription(
`
{n} batches {n} materials {n} triangles
`
                )
])

builder.AddTagToken(
    new TagTokenEntry("renderShadowQueue")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(5406582))
        .InsertSearchTags([STR_SearchTags.Examined])
        .SetDescription(
`
Submits the shadow render queue to the GPU — all shadow draw calls for one light.
`
        )
        .AddLabel(label_renderShadowQueue_report)
)

builder.AddTagToken(
    new TagTokenEntry("updateFrustumRenderQueue")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(5205839))
        .SetDescription(
`
Updates the render queue for a specific shadow frustum.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("Shadows_horizontalBlur")
        .WithDisplayName("horizontalBlur")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(8740418))
        .SetDescription(
`
Shadow map blur passes — multi-pass blur for soft shadows.

Shadows use multi-pass blur for smooth penumbra (shadow edge softness).
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("Shadows_verticalBlur")
        .WithDisplayName("verticalBlur")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(13467442))
        .AsAliasOf("Shadows_horizontalBlur")
)

builder.AddTagToken(
    new TagTokenEntry("Shadows_Sort")
        .WithDisplayName("Sort")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(2330147))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
\`Sort\` orders each shadow render-queue by material and index buffer to reduce GPU state changes
(a draw-order sort). \`Priority sort\` orders shadow casters by distance/priority to decide which get updated,
and \`Priority sort throttling\` caps how many are updated per frame.

The shadow system can throttle lower-priority shadow maps (update them less frequently) to save performance.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("Shadows_Priority_sort")
        .WithDisplayName("Priority sort")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(9333539))
        .AsAliasOf("Shadows_Sort")
)
builder.AddTagToken(
    new TagTokenEntry("Shadows_Priority_sort_throttling")
        .WithDisplayName("Priority sort throttling")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(9180951))
        .AsAliasOf("Shadows_Sort")
)



builder.AddTagToken(
    new TagTokenEntry("drawFrustums")
        .WithGroup(STR_TagGroups.Shadows)
        .WithColor(DecimalToRgb(14390128))
        .SetDescription(
`
Allocates atlas viewports and builds the frustum update list,
then dispatches the per-frustum shadow draw passes into the shadow atlas.
`
        )
)


export default {}
