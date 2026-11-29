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
    new TagGroupEntry(STR_TagGroups.OverflowGroup)
)


builder.AddTagToken(
    new TagTokenEntry("Navigation::computePath")
        .WithGroup(STR_TagGroups.OverflowGroup)
        .WithColor(DecimalToRgb(14390128))
        .SetDescription(
`
Computes a navigation path from start to goal on the navmesh.

The main pathfinding query. Searches the navigation mesh to find the shortest walkable path between two points.
Returns a series of waypoints.

**Performance notes:** Cost depends on path length and navmesh complexity. Long paths across large navmeshes are expensive.
Can spike when many scripts call \`PathfindingService:CreatePath()\` simultaneously.

**What game creators can do:**
- Cache paths and reuse them rather than recomputing every frame
- Limit pathfinding frequency (compute every 0.5-1 second, not every frame)
- Keep path distances reasonable (don't pathfind across the entire map)
- Reduce PathfindingModifier usage on large areas
- Reduce the number and world extents of \`Path:ComputeAsync()\` calls;
reuse paths for multiple agents that start/end at approximately similar locations
`
        )
)

const label_navRequest = makeLabelName("navRequest")
builder.AddGenericTagEntries([
        new TagLabel(label_navRequest)
                .SetDescription("Request: {Request}")
])

builder.AddTagToken(
    new TagTokenEntry("Navigation::navmeshWorkerFunction")
        .WithGroup(STR_TagGroups.OverflowGroup)
        .WithColor(DecimalToRgb(2321294))
        .InsertSearchTags([STR_SearchTags.Examined])
        .SetDescription(
`
Main navmesh worker loop — processes dirty tiles and regenerates their navigation meshes.

The background thread that processes the navmesh generation queue. Picks up dirty tiles
(areas where geometry changed) and regenerates their navigation data.

**Performance notes:** Runs in the background and shouldn't block the main thread.
However, heavy generation work can compete for CPU time with other threads.
`
        )
        .AddLabel(label_navRequest)
)

builder.AddTagToken(
    new TagTokenEntry("Navigation::rasterizeTile")
        .WithGroup(STR_TagGroups.OverflowGroup)
        .WithColor(DecimalToRgb(5205839))
        .SetDescription(
`
Updates navigation tiles needed for a pathfinding request, usually followed by computePath which requires those tiles be up-to-date.

Updates the navigation tiles required for a pathfinding request,
converting the parts and terrain within a tile into a heightfield representation.
Usually followed by \`computePath\`, which requires those tiles to be up-to-date.

**Performance notes:** Cost depends on the number and complexity of parts in the tile.
Dense areas with many parts take longer.

**What game creators can do:**
- Reduce the number of pathfinding tile invalidations, as this causes those paths to need recomputing.
This is caused by non-navigable parts moving.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Navigation::preprocessParts")
        .WithGroup(STR_TagGroups.OverflowGroup)
        .WithColor(DecimalToRgb(5406582))
        .SetDescription(
`
Preprocesses part geometry for rasterization — collects and transforms part shapes.

Gathers all parts in the tile's bounds and prepares their collision geometry for the rasterizer.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Navigation::getPrimitivesOverlapping")
        .WithGroup(STR_TagGroups.OverflowGroup)
        .WithColor(DecimalToRgb(6266783))
        .SetDescription(
`
Broadphase query — finds all physics primitives overlapping a pathfinding tile's bounds.

Finds all physics primitives overlapping the tile bounds using broadphase queries.

**What game creators can do:**
- Reduce the part count
`
        )
)



builder.AddTagToken(
    new TagTokenEntry("Navigation::buildCompactHeightfield")
        .WithGroup(STR_TagGroups.OverflowGroup)
        .WithColor(DecimalToRgb(9315107))
        .SetDescription(
`
Builds a compact heightfield from the rasterized data — compresses the voxel grid.

Converts the raw heightfield into a compressed representation that the region builder can work with.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Navigation::buildOffMeshConnections")
        .WithGroup(STR_TagGroups.OverflowGroup)
        .WithColor(DecimalToRgb(2330147))
        .SetDescription(
`
Builds automatic off-mesh connections — jump, drop, and climb links derived from the heightfield geometry.

Generates the engine's automatic jump/drop/climb connections across gaps and ledges.
Creator-defined \`PathfindingLink\` instances are added in a separate step outside this scope.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Navigation::buildRegions")
        .WithGroup(STR_TagGroups.OverflowGroup)
        .WithColor(DecimalToRgb(9333539))
        .SetDescription(
`
Builds navigable regions by flood-filling connected walkable areas.

Groups connected walkable voxels into contiguous regions that will become navmesh polygons.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Navigation::buildContours")
        .WithGroup(STR_TagGroups.OverflowGroup)
        .WithColor(DecimalToRgb(13382297))
        .SetDescription(
`
Builds contour outlines of navigable regions — extracts region boundaries.

Traces the edges of each region to create polygon outlines for the navmesh.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Navigation::buildPolyMesh")
        .WithGroup(STR_TagGroups.OverflowGroup)
        .WithColor(DecimalToRgb(2330147))
        .SetDescription(
`
Builds the polygon mesh from contours — creates the final navmesh triangulation.

Triangulates the region contours into a polygon mesh suitable for pathfinding queries.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Navigation::buildNavMeshTiles")
        .WithGroup(STR_TagGroups.OverflowGroup)
        .WithColor(DecimalToRgb(13382297))
        .SetDescription(
`
Assembles the final navmesh tile from the polygon mesh — creates the runtime query tile data.

Packages the generated navmesh into the runtime format for pathfinding queries.
`
        )
)



export default {}
