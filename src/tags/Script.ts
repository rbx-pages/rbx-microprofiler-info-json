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
    new TagGroupEntry(STR_TagGroups.Script)
        .SetDescription(
`
The Script group contains scopes for Lua/Luau script execution, parallel VM management,
garbage collection, and deferred operations.
These scopes fire on the main thread (serial execution) and worker threads (parallel Luau).
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("Script_runSerial")
        .WithDisplayName("runSerial")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(12088115))
        .SetDescription(
`
Resumes threads scheduled for serial execution during the Parallel Luau work-queue iteration —
the serial half of the parallel/serial orchestration.

During each Parallel Luau work-queue iteration this drains the serial-thread queue:
threads that were scheduled to run serially (e.g. work deferred back from the parallel phase) are resumed one at a time.
It is one part of the parallel/serial orchestration, not the main script-execution loop.

**Performance notes:** Wide \`runSerial\` means scripts are doing expensive work on the main thread.
This directly blocks the frame.

**What game creators can do:**
- Move expensive computations to \`task.desynchronize()\` for parallel execution
- Break large loops with \`task.wait()\` to spread across frames
- Use native Luau types and avoid excessive table allocations
- Profile individual scripts using the ScriptProfiler
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Script_runParallel")
        .WithDisplayName("runParallel")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Executes Lua scripts across parallel VM threads — distributes Actor-isolated scripts to worker threads.

Scripts inside Actor instances that have called \`task.desynchronize()\` execute here in parallel across multiple worker threads.
Each Actor's VM runs independently.

**Performance notes:** Wide \`runParallel\` on worker threads is generally fine (doesn't block the main thread).
However, the main thread waits for all parallel work to complete before continuing.

**What game creators can do:**
- Balance work across Actors (avoid one Actor doing all the work)
- Keep parallel code free of calls that force synchronization
- Use \`SharedTable\` for data sharing instead of BindableEvents
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Script_runSignals")
        .WithDisplayName("runSignals")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Delivers signal results from parallel execution back to the main thread.

After parallel work completes, signals that were queued during parallel execution are delivered on the main thread.
This includes BindableEvent signals and other cross-Actor communication.

**Performance notes:** Cost depends on the number of signals queued during parallel execution.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("resumeVMThreads")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Resumes Luau coroutines/threads that are ready to continue.

Core VM thread resumption — wakes up coroutines that were yielded by task.wait(), events,
or other yielding operations and have become ready.

**Performance notes:** Per-thread overhead is minimal.
Total cost = number of threads being resumed × their execution time.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("resumeParallelWaitingScripts")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(9315179))
        .SetDescription(
`
Orchestrates resumption of scripts waiting for parallel execution results.

Coordinates the parallel → serial transition: collects parallel work,
distributes to workers, waits for completion, then delivers results.

**Nesting:** Contains: collectParallel → runParallel → runSignals → runSerial.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("collectParallel")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Collects and buckets parallel-ready scripts into per-thread work queues.

Organizes scripts that are ready for parallel execution into thread-safe buckets for distribution to worker threads.

**Performance notes:** Fast organizational pass. Cost proportional to the number of parallel-ready scripts.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("executeParallelHybridCallback")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Executes a hybrid parallel/serial callback — scripts that partially run in parallel.

Used by the hybrid parallel queue where some work is parallel-safe but the callback needs both parallel and serial phases.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Script_delayedThreads")
        .WithDisplayName("delayedThreads")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(12088115))
        .SetDescription(
`
Resumes threads whose \`task.wait(N)\` or \`task.delay(N)\` timers have expired.

Checks all sleeping threads and resumes any whose delay timer has elapsed.
Runs at the start of each frame before other script work.

**Performance notes:** Cost proportional to the number of threads with expired timers.
If many scripts use short delays (task.wait(0)), they all wake up every frame.

**What game creators can do:**
- Use longer delay values when possible
- Avoid task.wait(0) in tight loops (use task.defer instead if appropriate)
- Consolidate periodic logic into fewer scripts
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Script_deferredThreads")
        .WithDisplayName("deferredThreads")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(5855659))
        .SetDescription(
`
Processes callbacks queued with \`task.defer()\` — runs them at the end of the current resumption cycle.

Executes all deferred callbacks that were queued during the current frame's script execution.
Deferred callbacks run after the current batch of signal handlers completes.

**Performance notes:** Same as general script execution. Too many deferred callbacks can extend frame time.

**What game creators can do:**
- Reduce how much work you queue with \`task.defer()\` each frame; run work directly when deferral isn't needed.
- Avoid deferred callbacks that themselves queue more deferred work — this can snowball within a frame.
- Disconnect event connections you no longer need, and debounce or batch very high-frequency signal handlers.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Script_deleteDeferred")
        .WithDisplayName("deleteDeferred")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(16723791))
        .SetDescription(
`
Releases instances that were queued for deferred deletion, freeing them at a GC-safe point.

Instances whose destruction must be delayed for safe Lua lifetime management are held in a pending free-list and released here;
the list and each script VM's deferred-deletion list are cleared.
This is unrelated to the deferred signal-behavior (event delivery) mode.

**Performance notes:** Typically fast. Can spike when destroying large instance hierarchies.
`
        )
)


// GC


builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::onPreAnimation")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Lifecycle hooks that drive Server Authority script execution at specific points in the frame.

Each hook invokes scripts at the corresponding phase:
- \`onPreAnimation\` — before animation evaluation
- \`onPreSimulation\` — before physics
- \`onPostSimulation\` — after physics
- \`onFixedHeartbeat\` — fixed-rate heartbeat
- \`onPresentation\` — before rendering

**Performance notes:** Cost = script execution at that phase.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::onPreSimulation")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScriptService::onPreAnimation")
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::onPostSimulation")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScriptService::onPreAnimation")
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::onFixedHeartbeat")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScriptService::onPreAnimation")
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::onPresentation")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScriptService::onPreAnimation")
)

builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::stepAllObjects")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Steps all Server-Authority-managed objects through one simulation frame.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::startAuroraServiceStep")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Bookends for a service step — initialization and completion phases.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::completeAuroraServiceStep")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScriptService::startAuroraServiceStep")
)

builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::finishFrame")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Finalizes the frame — commits state changes and prepares for the next frame.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::iterativelyProcessMessages")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Processes inter-object messages iteratively until stable.

Messages between objects can trigger cascading state changes. This scope iterates until no new messages are generated.

**Performance notes:** Normally fast. Can spike if objects create long message chains.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::rollback")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Reverts script state when the server's authoritative state diverges from the client's prediction.

**Performance notes:** See Simulation group → \`AuroraService::rollback\` for full details.
Frequent rollbacks usually indicate high latency or diverging client/server simulations.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::rollbackToWorldStep")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScriptService::rollback")
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::rollbackEffectedObjectsAtFrame")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScriptService::rollback")
)


builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::snapshotRollback")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Captures state snapshots for rollback support and hooks into the engine simulation.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScriptService::simulateEngineHook")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScriptService::snapshotRollback")
)


builder.AddTagToken(
    new TagTokenEntry("AuroraScript::start")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Lifecycle management for individual scripts — initialization and teardown.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScript::stop")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScript::start")
)

builder.AddTagToken(
    new TagTokenEntry("AuroraScript::invokeCallback")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Invokes a Lua callback function from the script system.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("AuroraScript::processUpdate")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Processes state updates and messages for one script.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScript::processUpdates")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScript::processUpdate")
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScript::processMessages")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScript::processUpdate")
)


builder.AddTagToken(
    new TagTokenEntry("AuroraScript::onStartFrame")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Per-frame lifecycle hooks for individual scripts.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScript::onSendScheduledMessages")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScript::onStartFrame")
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScript::onSimulate")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScript::onStartFrame")
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScript::stepObjectsAtFrame")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScript::onStartFrame")
)
builder.AddTagToken(
    new TagTokenEntry("AuroraScript::onFinishFrame")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("AuroraScript::onStartFrame")
)

builder.AddTagToken(
    new TagTokenEntry("AuroraScript::readStateObject")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Reads a state object from the state store for script access.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("AuroraScript::snapshotRollback")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Captures a rollback snapshot for one script.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("AuroraScriptRuntime::invoke")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Low-level Luau callback invocation wrapper.

**Labels:** Emits the function name being invoked — visible on hover in the timeline.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Script_getCollection")
        .WithDisplayName("getCollection")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(2330147))
        .SetDescription(
`
Retrieves the internal instance collection for a given class/type name — an engine-internal registry,
distinct from the CollectionService tag query (\`GetTagged\`).

**Performance notes:** Fast for small collections. Can be expensive if a tag has thousands of instances.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("addInstance")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(6266783))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
**Adds a tag to an instance — registers it with CollectionService.**

**Performance notes:** Negligible per-call.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("addTag")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(32767))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("addInstance")
)
builder.AddTagToken(
    new TagTokenEntry("addTagHelper")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(10079282))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("addInstance")
)
builder.AddTagToken(
    new TagTokenEntry("addTagLua")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(11904578))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("addInstance")
)

// removeTag / removeTagLua
builder.AddTagToken(
    new TagTokenEntry("removeTag")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(13382297))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Removes a tag from an instance. (The \`removeTagLua\` label is reused by a few other CollectionService operations —
reading an instance's tags (\`GetTags\`), listing every tag in use (\`GetAllTags\`),
and instance teardown — so a \`removeTagLua\` block in a capture may be one of those rather than a tag removal.)
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("removeTagLua")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(8855416))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("removeTag")
)

builder.AddTagToken(
    new TagTokenEntry("computeAddedAndRemoved")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Computes the tag diff for a single instance — which tag names were added or removed between its previous and current tag strings.

Called from onTagsChanged when an instance's tags change, so that per-tag added/removed signals can be fired for that instance.

**Performance notes:** O(collection size). Fast for small collections.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("getTagged")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Tag-query APIs backing the Lua \`GetTagged\` and \`GetTags\` calls (and the enumerate-all-tags query).
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("getAllTags")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("getTagged")
)
builder.AddTagToken(
    new TagTokenEntry("getTagsLua")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("getTagged")
)


builder.AddTagToken(
    new TagTokenEntry("hasTag")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Checks if an instance has a specific tag.

**Performance notes:** O(n) in the number of tags on the instance —
a linear scan of the instance's tag list, not a hash lookup.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("hasTagLua")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("hasTag")
)


builder.AddTagToken(
    new TagTokenEntry("getInstanceAddedSignal")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Returns the signal for tag add/remove events.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("getInstanceRemovedSignal")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("getInstanceAddedSignal")
)

builder.AddTagToken(
    new TagTokenEntry("iterateCollection")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Iterates all instances in a collection, invoking a callback for each.

**Performance notes:** Cost proportional to collection size.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("connectToSignal")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Connects Lua callbacks to instance signals within the collection system.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("connectPropertyChangedCallback")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("connectToSignal")
)
builder.AddTagToken(
    new TagTokenEntry("connectAttributeChangedCallback")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("connectToSignal")
)


builder.AddTagToken(
    new TagTokenEntry("Script_match")
        .WithDisplayName("match")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Matches or unmatches an instance against collection query criteria.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("Script_unmatch")
        .WithDisplayName("unmatch")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("Script_match")
)


builder.AddTagToken(
    new TagTokenEntry("onTaggedInstanceServiceProvider")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(2330147))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Internal event handlers for tag system state changes.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("onTagsChanged")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("onTaggedInstanceServiceProvider")
)
builder.AddTagToken(
    new TagTokenEntry("tagRemoved")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(65407))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("onTaggedInstanceServiceProvider")
)

builder.AddTagToken(
    new TagTokenEntry("CollectionWatcherConstructor")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Constructs a CollectionWatcher — sets up monitoring for a tag collection.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::runProcessAsync")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Runs the heap memory report generation — either async (non-blocking) or immediate (blocking).

**Performance notes:** Expensive — pauses Luau VMs and traverses the entire heap. Only used for diagnostics.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::runProcessImmediate")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("LuauHeapMemoryReport::runProcessAsync")
)


builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::runGc")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Forces a full GC cycle as part of heap profiling to get accurate live-object counts.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::gc")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("LuauHeapMemoryReport::runGc")
)


builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::collectInstances")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Sub-phases of heap analysis: collecting instance data, building the object graph, linking references, aggregating statistics,
and generating the report.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::collectBasicStats")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("LuauHeapMemoryReport::collectInstances")
)
builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::prepareGraph")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("LuauHeapMemoryReport::collectInstances")
)
builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::linkHeap")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("LuauHeapMemoryReport::collectInstances")
)
builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::aggregate")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("LuauHeapMemoryReport::collectInstances")
)
builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::collect")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("LuauHeapMemoryReport::collectInstances")
)
builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::createResultTable")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("LuauHeapMemoryReport::collectInstances")
)
builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::reportTelemetry")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("LuauHeapMemoryReport::collectInstances")
)
builder.AddTagToken(
    new TagTokenEntry("LuauHeapMemoryReport::processCoroutineBody")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("LuauHeapMemoryReport::collectInstances")
)

builder.AddTagToken(
    new TagTokenEntry("LuauUniqueReferenceReportProcess:: (same sub-phases + walkRoots)")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Unique/leaked reference report — flags instances held by exactly one reference,
and also instances not parented under the DataModel.
Its sub-phases are collectInstances, prepareGraph, linkHeap, walkRoots, collectBasicStats, createResultTable, reportTelemetry,
processCoroutineBody.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("getLuauHeapMemoryReport")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Top-level API entry points for heap profiling features.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("getLuauHeapInstanceReferenceReport")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("getLuauHeapMemoryReport")
)
builder.AddTagToken(
    new TagTokenEntry("getLuauHeapJSONDataAsync")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("getLuauHeapMemoryReport")
)
builder.AddTagToken(
    new TagTokenEntry("getRootObjectsMemoryAsync")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("getLuauHeapMemoryReport")
)


builder.AddTagToken(
    new TagTokenEntry("Script_ScriptName")
        .WithDisplayName("$Script_<ScriptName>")
        .WithGroup(STR_TagGroups.Script)
        .SetDescription(
`
Timers with these names indicate activity in a script. This gives profiling info about how long a script took to perform.

Identifies which script is currently executing.

When you see \`Script_Animate\`, \`Script_CameraModule\`, or any \`Script_*\` scope,
it means that particular script's code is running. The name matches the script's \`Name\` property in the Explorer.
The script can be yours or one of Roblox's internal or core scripts.

**Performance notes:** If a specific \`Script_*\` scope is wide, that script is consuming significant frame time.
Open it in the Script Profiler for line-level detail.
`
        )
)



builder.AddTagToken(
    new TagTokenEntry("$ScriptOverflow")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(14390128))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
The profiler ran out of available scope slots for this category.

When more unique script scopes are active than the pool can track,
additional scopes are grouped into overflow buckets depending on their type:

- **\`$ScriptOverflow\`:** Used for scopes representing unique scripts.
Viewers typically replace this technical name with the real script name stored in the scope's first label,
prepended with an asterisk (e.g., \`*Script_MyGameScript\`).
- **\`$ProfileBeginOverflow\`:** Used for custom \`debug.profilebegin\` scopes.
Viewers typically replace this technical name with the real scope name stored in the scope's first label,
prepended with an asterisk (e.g., \`*MyCustomLuauScope\`).

**What game creators can do:**
- Reduce the number of \`debug.profilebegin\` regions in game scripts
- Avoid generating dynamic scope names
- Avoid having hundreds of single-function scripts
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("$ProfileBeginOverflow")
        .WithGroup(STR_TagGroups.Script)
        .WithColor(DecimalToRgb(13382297))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("$ScriptOverflow")
)

builder.AddTagToken(
    new TagTokenEntry("::*CoreScriptScope*")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
A scope belonging to an internal or core script rather than game scripts.

Scopes with names starting with \`::\` belong to scripts that are not directly included as part of your game (such as CoreScripts).
The name of the script is always shown in its parent scope.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("debug.profilebegin")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Custom profiler scopes created by game scripts using \`debug.profilebegin("name")\` and \`debug.profileend()\`.

These always appear nested inside the \`Script_*\` scope of the script that created them.
Any scope name that doesn't match a known engine scope is likely a custom scope from game scripts.
Developers use these to measure specific sections of their code.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("debug.profileend")
        .WithGroup(STR_TagGroups.Script)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("debug.profilebegin")
)




export default {}
