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
    new TagGroupEntry(STR_TagGroups.LC)
        .SetDescription(
`
The LC group contains scopes for the layered clothing (LC) and cage deformer system: mesh deformation for clothing layers,
body wraps, and avatar shape customization.
These scopes fire on the main thread and worker threads during avatar rendering preparation.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("deformBase")
        .WithGroup(STR_TagGroups.LC)
        .WithColor(DecimalToRgb(5526612))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Builds RBF deformation solutions for WrapDeformer-equipped parts in the base layer —
computes how each body part's cage transforms from its rest pose to the deformed pose.

Runs the core deformation algorithm for each avatar body part, producing the deformation field
that will be used to deform the avatar body mesh.

**Performance notes:** Cost per avatar with layered clothing. More layers = more deformation work.

**What game creators can do:**
- Limit the number of layered clothing items per character
- Use fewer NPCs with full layered clothing in close proximity
- Characters far from the camera may have deformation LOD applied
`
        )
)



export default {}
