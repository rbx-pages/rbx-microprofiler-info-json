import builderHelper, {STR_TagGroups, STR_SearchTags} from "../utils/builderHelper"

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
    new TagGroupEntry(STR_TagGroups.Jobs)
        .SetDescription(
`
The Jobs group contains scopes for all TaskScheduler jobs.
Each job appears as a profiler scope whenever it runs, and the scope covers the job's entire per-frame execution.

Jobs appear in the profiler with the format: **\`\`JobName(Priority;ArbiterName)\`\`** — e.g., \`\`Simulation(Simulation;LuaApp)\`\`.
`
        )
)



builder.AddTagToken(
    new TagTokenEntry("TS::Step")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(5205839))
        .SetDescription(
`
One step of the TaskScheduler — selects and dispatches the next ready job.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("TS::JobStep")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(12088115))
        .SetDescription(
`
Executes one job's step() function — the inner scope of actual job work.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("TS::JobWait")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
A job is waiting for a condition (blocked by tryJobAgain mechanism).
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("TS::ArbiterStep")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(10079282))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Steps the arbiter — manages job ordering within one DataModel context.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("TS::Reschedule")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(5205839))
        .SetDescription(
`
**Reschedules a job that has more work remaining.**
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("TS::GC")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(16744192))
        .SetDescription(
`
TaskScheduler garbage collection — removes completed or dead jobs.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("Heartbeat")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(9315107))
        .SetDescription(
`
The per-frame heartbeat job — runs all heartbeat subscribers and RunService.Heartbeat callbacks.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Simulation")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(6266783))
        .SetDescription(
`
The physics simulation job — steps humanoids, animation, physics solver at fixed rate.

**Performance notes:** An umbrella for the fixed-rate step — its width is the sum of the physics solve,
humanoid stepping, and animation it runs.

**What game creators can do:**
- Reduce the number of moving physics bodies and constraints, and let bodies sleep when at rest.
- Reduce the number of actively-simulated \`Humanoid\`s and simultaneously-playing animations.
- Expand the scope to see whether physics, humanoids, or animation dominates, then target that.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("RenderJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(3715294))
        .SetDescription(
`
**The main rendering job — executes the full render pipeline (Perform phase).**

**Performance notes:** An umbrella for the whole render pipeline — its width is the sum of its passes
(scene render, geometry updates, post-effects, GPU waits).

**What game creators can do:** Expand it and target the widest child pass — e.g. the \`Scene\` render, \`updateRenderQueue\`,
or a GPU wait (\`waitOnGpu\` / \`waitUntilCompleted\`, which indicate a GPU-bound frame). Each of those entries has its own levers.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("PreRenderJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(2321294))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
The pre-render job — runs the render step ahead of the main render job (and updates VR state on VR platforms).
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("SimpleRenderStepJob")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
A render-step job used in headless / minimal rendering contexts. Calls the same render step as the main render jobs.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("InputDispatch")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Dispatches input events — processes keyboard, mouse, touch, and gamepad input.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("LuaGc")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(5406582))
        .SetDescription(
`
Runs the Luau garbage collector as a scheduled job.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("WaitingHybridScriptsJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(5406582))
        .SetDescription(
`
Resumes scripts waiting on \`Instance:WaitForChild()\` or \`task.wait()\`.

Usually runs ~30 times per second. It has an execution-time budget,
so a heavy backlog of waiting scripts is spread across multiple runs.

**What game creators can do:**
- Reduce the number of waiting scripts, or shorten long computations before a script yields
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Allocate Bandwidth and Run Senders")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(32767))
        .SetDescription(
`
Allocates network bandwidth budget and sends replication data to clients.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("Replicator_ProcessPackets")
        .WithDisplayName("Replicator ProcessPackets")
        .WithGroup(STR_TagGroups.Network)
        .WithColor(DecimalToRgb(5526612))
        .SetDescription(
`
Processes received network packets — deserializes incoming replication data.

Processes contents of network packets, such as motion, event invocations and property changes.

**What game creators can do:**
- Reduce the number or size of objects being replicated, or do this in incremental steps.
May increase if map size increases.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Replicator SendData")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(5855659))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Sends queued instance and property data to connected clients.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Replicator StreamData")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(5855659))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Streams instances to/from clients based on proximity.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Replicator GC Job")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(2321294))
        .SetDescription(
`
**Manages instance-streaming region lifecycle on the client — pauses, expands, and garbage-collects streamed regions
based on the character's position.**
`
        )
)





builder.AddTagToken(
    new TagTokenEntry("InstanceObjectManager Job")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(32767))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Manages instance lifecycle for streaming — creates/destroys instances as they stream in/out.
`
        )
)


// Distributed Physics Ownership


// Net PacketReceive


builder.AddTagToken(
    new TagTokenEntry("Net Peer Send")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(16723791))
        .SetDescription(
`
Sends raw network packets to connected peers.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Net Peer Stats")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Collects network peer statistics (latency, bandwidth, packet loss).
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Network Join Processor")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(2321294))
        .SetDescription(
`
Processes player join requests — builds the initial world snapshot.
`
        )
)

// Network Quality Processor / Network Quality Responder
builder.AddTagToken(
    new TagTokenEntry("Network Quality Processor")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(5855659))
        .SetDescription(
`
Periodic server-side per-connection maintenance jobs.
Each runs over all client connections on a throttled interval (a few times per second).
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("Network Quality Responder")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(5205839))
        .AsAliasOf("Network Quality Processor")
)

builder.AddTagToken(
    new TagTokenEntry("Network Disconnect Clean Up")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(9315179))
        .SetDescription(
`
Cleans up after a player disconnects.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("ServerToClientSender")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(3715294))
        .SetDescription(
`
Sends real-time text translations from the server to a specific client (server-side job).
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("Jobs_Sound")
        .WithDisplayName("Sound")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(16744192))
        .SetDescription(
`
The runtime \`Sound\` job advances the audio mix each frame;
\`Sound Job Studio\` is a Studio-only job that steps sound-asset loading into channels.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("Sound_Job_Studio")
        .WithDisplayName("Sound Job Studio")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("Jobs_Sound")
)

builder.AddTagToken(
    new TagTokenEntry("NavigationJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(3715294))
        .SetDescription(
`
Processes navigation mesh generation on a background thread.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("PathUpdateJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(2330147))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Updates computed paths when the navmesh changes.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Terrain_GridJob")
        .WithDisplayName("GridJob")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
The terrain worker job — processes terrain read/write/LOD operations.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Jobs_Video")
        .WithDisplayName("Video")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(7396243))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Video playback job — steps VideoFrame playback each frame (VideoService clients, playback managers, and thumbnail generation).
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("VideoCaptureTimer")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Monitors elapsed time during video capture and stops capture when duration limit is reached or render buffer timeout occurs.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("VideoStreamMonitor")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Monitors active video streams and closes a stream when no new frames have arrived for longer
than a timeout (derived from the stream's frame rate).
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Format Muxer")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Muxes audio/video streams into a container format.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("LocalPlaybackJob")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Handles local video playback.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("DataStoreJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(32767))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Manages DataStore request execution including adding throttling budgets,
executing throttled and retry requests, refetching cached keys, and refreshing locks.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("MemoryStoreJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(5526612))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Processes MemoryStore requests.
`
        )
)




builder.AddTagToken(
    new TagTokenEntry("AnalyticsServiceJob")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Batches and sends analytics events.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("CollectionServiceJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(14390128))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Collects per-frame CollectionService tag operation metrics, processes
pending player disconnections for tag rule cleanup, and reports telemetry.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Romark Phase Tracking Job")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Tracks performance phases for telemetry.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("ScreenTimeHeartbeatJob")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Executes a periodic heartbeat for screen time tracking.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("DataModelSnapshotJob")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Captures DataModel state snapshots.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("SoapMicroprofilingHeartbeatJob")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Profiling heartbeat for server diagnostics.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("HttpRbxApiJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(13382297))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Processes HTTP API requests to Roblox services.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("LogServiceJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(9315179))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Batches and processes log events for analytics/telemetry on a 1 Hz interval.
`
        )
)



builder.AddTagToken(
    new TagTokenEntry("MemoryPrioritizationJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(14381275))
        .SetDescription(
`
A periodic client-side job that monitors how much memory the app is using against
what's available and tracks the current level of memory pressure. As memory runs low it asks memory-holding
systems to release memory so the app stays within the device's memory budget. Runs on mobile and Windows clients,
and matters most on memory-constrained devices such as phones and tablets.

It ticks at a low fixed rate, so it is normally negligible in a capture.
If it is doing noticeable work — or running its checks frequently — the client is under
memory pressure (running low on available memory), which on constrained devices is what precedes out-of-memory problems.

**Performance notes:** Tiny under normal conditions.
Elevated activity here is a *symptom* of high memory usage, not a frame-cost problem in the job itself.

**What game creators can do:**
- Reduce the client's memory footprint: fewer and smaller textures, meshes, and sounds; reuse assets;
and keep resident instance counts down.
- Use instance streaming so distant content isn't all held in memory at once.
- Watch for memory leaks — memory that only ever grows (e.g. instances, connections, or tables never cleaned up).

Keeping memory usage low keeps pressure low, so the engine doesn't have to shed memory and is
far less likely to run out of memory on constrained devices.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("TimerTickerJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(16744192))
        .SetDescription(
`
Advances engine timer ticks.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("PhysicsTrackerJob")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Collects physics state changes (position/rotation) for BaseParts that moved and batches them by frame intervals.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("CreatorConfigProviderPollingJob")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Polls and reports creator configuration settings.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("CreatorConfigProviderReportingJob")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("CreatorConfigProviderPollingJob")
)
builder.AddTagToken(
    new TagTokenEntry("CreatorConfigPlatformProviderPollingJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(11904578))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("CreatorConfigProviderPollingJob")
)
builder.AddTagToken(
    new TagTokenEntry("CreatorConfigPlatformProviderReportingJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(16723791))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("CreatorConfigProviderPollingJob")
)


builder.AddTagToken(
    new TagTokenEntry("RCCInstanceTrackingDMJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(13467442))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Server instance tracking.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("PluginOTAJob")
        .WithGroup(STR_TagGroups.Jobs)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Over-the-air plugin update checking.
`
        )
)




builder.AddTagToken(
    new TagTokenEntry("EventBroadcastrelayFireEventJob")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(16744192))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Fires queued events through the cross-DataModel event-relay system.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("WorkspaceTaskQueue")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(9315107))
        .SetDescription(
`
Various task queues that batch operations for their respective subsystems.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("ScriptContextTaskQueue")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(14390128))
        .AsAliasOf("WorkspaceTaskQueue")
)
builder.AddTagToken(
    new TagTokenEntry("HumanoidParallelManagerTaskQueue")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(65407))
        .AsAliasOf("WorkspaceTaskQueue")
)
builder.AddTagToken(
    new TagTokenEntry("AnimatorParallelManagerTaskQueue")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(5205839))
        .AsAliasOf("WorkspaceTaskQueue")
)
builder.AddTagToken(
    new TagTokenEntry("SlimReplicationTaskQueue")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(13467442))
        .AsAliasOf("WorkspaceTaskQueue")
)
builder.AddTagToken(
    new TagTokenEntry("SmoothClusterTaskQueue")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(10040013))
        .AsAliasOf("WorkspaceTaskQueue")
)
builder.AddTagToken(
    new TagTokenEntry("SceneUpdaterTaskQueue")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(14381275))
        .AsAliasOf("WorkspaceTaskQueue")
)
builder.AddTagToken(
    new TagTokenEntry("DataModelCharacterTaskQueue")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(65407))
        .AsAliasOf("WorkspaceTaskQueue")
)



builder.AddTagToken(
    new TagTokenEntry("MegaReplicatorTaskQueue")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(13467442))
        .SetDescription(
`
**Server-side replication task queues. \`MegaReplicatorTaskQueue\` runs the per-frame work of sending
replicated state out to connected clients — property changes, physics and touch updates, instance streaming,
and the initial snapshot sent to joining players; \`MegaReplicatorPPRTaskQueue\` processes incoming physics updates in parallel.
Both run on the server, so a wide block here is server frame time, not the client's.**

The work is spread across worker threads and is fundamentally per-connected-player: for each client the server serializes that
client's share of changed state. It gets wide when there is simply a lot to replicate. If it is wide, expand it —
the widest child phase (sending property changes, sending physics/touch updates, instance streaming, or a joining player's snapshot)
points to which cause below dominates.

**Performance notes:** Cost scales roughly with (connected players) × (amount of state changing per player each frame).
Player joins add a bursty spike, since a large slice of the world is serialized for the joining client.

**What game creators can do:**
- Reduce how many properties change each frame on replicated instances — avoid rewriting properties every frame;
batch or throttle updates, and change only what truly needs to replicate.
- Reduce the number of moving, network-simulated parts and unnecessary touch events; anchor parts that don't need to move.
- In large or dense worlds, lower \`Workspace.StreamingTargetRadius\` and reduce the total instance count so less is
streamed to each player.
- Spread player joins out over time where possible — join bursts are the most expensive moments.
- Fewer simultaneously connected players is the single biggest lever, since every phase scales per player.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("MegaReplicatorPPRTaskQueue")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(32767))
        .AsAliasOf("MegaReplicatorTaskQueue")
)



builder.AddTagToken(
    new TagTokenEntry("Write Marshalled")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(9315107))
        .SetDescription(
`
Thread-safe operations that are marshalled to the DataModel thread.
Write requires write lock, Read requires read lock, None requires no lock.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("Read Marshalled")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(8855416))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("Write Marshalled")
)
builder.AddTagToken(
    new TagTokenEntry("None Marshalled")
        .WithGroup(STR_TagGroups.Jobs)
        .WithColor(DecimalToRgb(13382297))
        .AsAliasOf("Write Marshalled")
)


export default {}
