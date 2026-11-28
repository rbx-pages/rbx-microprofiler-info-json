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
    new TagGroupEntry(STR_TagGroups.Sound)
        .SetDescription(
`
The Sound group contains scopes for audio processing: audio engine updates,
spatial audio panning and occlusion, instance stepping, reverb, and speech-to-text encoding.
While some per-frame tasks run on the main thread - such as passing spatial position info from
the datamodel to the audio engine - core processing is handled by a few dedicated threads,
including the mixer and asset loading threads.
`
        )
)


export default {}
