# Conversation

Types:

- <code><a href="./src/resources/conversation/conversation.ts">AttachmentDto</a></code>
- <code><a href="./src/resources/conversation/conversation.ts">TicketEvent</a></code>
- <code><a href="./src/resources/conversation/conversation.ts">TicketMessageDto</a></code>
- <code><a href="./src/resources/conversation/conversation.ts">ConversationUpdateResponse</a></code>

Methods:

- <code title="patch /v1/conversation/{conversationId}">client.conversation.<a href="./src/resources/conversation/conversation.ts">update</a>(conversationID, { ...params }) -> ConversationUpdateResponse</code>

## Email

Types:

- <code><a href="./src/resources/conversation/email.ts">EmailGenerateResponse</a></code>
- <code><a href="./src/resources/conversation/email.ts">EmailGetResponse</a></code>
- <code><a href="./src/resources/conversation/email.ts">EmailStartResponse</a></code>

Methods:

- <code title="post /v1/conversation/email/message">client.conversation.email.<a href="./src/resources/conversation/email.ts">generate</a>({ ...params }) -> EmailGenerateResponse</code>
- <code title="get /v1/conversation/email/message">client.conversation.email.<a href="./src/resources/conversation/email.ts">get</a>({ ...params }) -> EmailGetResponse</code>
- <code title="post /v1/conversation/email/create">client.conversation.email.<a href="./src/resources/conversation/email.ts">start</a>({ ...params }) -> EmailStartResponse</code>

## Chat

Types:

- <code><a href="./src/resources/conversation/chat.ts">ChatGenerateResponse</a></code>
- <code><a href="./src/resources/conversation/chat.ts">ChatGetResponse</a></code>
- <code><a href="./src/resources/conversation/chat.ts">ChatStartResponse</a></code>

Methods:

- <code title="post /v1/conversation/chat/message">client.conversation.chat.<a href="./src/resources/conversation/chat.ts">generate</a>({ ...params }) -> ChatGenerateResponse</code>
- <code title="get /v1/conversation/chat/message">client.conversation.chat.<a href="./src/resources/conversation/chat.ts">get</a>({ ...params }) -> ChatGetResponse</code>
- <code title="post /v1/conversation/chat/create">client.conversation.chat.<a href="./src/resources/conversation/chat.ts">start</a>({ ...params }) -> ChatStartResponse</code>

## Voice

Types:

- <code><a href="./src/resources/conversation/voice.ts">VoiceOutboundResponse</a></code>

Methods:

- <code title="post /v1/conversation/voice/outbound">client.conversation.voice.<a href="./src/resources/conversation/voice.ts">outbound</a>({ ...params }) -> VoiceOutboundResponse</code>

### Web

Types:

- <code><a href="./src/resources/conversation/voice/web.ts">WebCreateResponse</a></code>

Methods:

- <code title="post /v1/conversation/voice/web/create">client.conversation.voice.web.<a href="./src/resources/conversation/voice/web.ts">create</a>({ ...params }) -> WebCreateResponse</code>

# Customer

Types:

- <code><a href="./src/resources/customer/customer.ts">CustomerCreateResponse</a></code>
- <code><a href="./src/resources/customer/customer.ts">CustomerUpdateResponse</a></code>
- <code><a href="./src/resources/customer/customer.ts">CustomerGetResponse</a></code>
- <code><a href="./src/resources/customer/customer.ts">CustomerTokenResponse</a></code>
- <code><a href="./src/resources/customer/customer.ts">CustomerUpdateConsentResponse</a></code>

Methods:

- <code title="post /v1/customer">client.customer.<a href="./src/resources/customer/customer.ts">create</a>({ ...params }) -> CustomerCreateResponse</code>
- <code title="put /v1/customer/{id}">client.customer.<a href="./src/resources/customer/customer.ts">update</a>(id, { ...params }) -> CustomerUpdateResponse</code>
- <code title="get /v1/customer">client.customer.<a href="./src/resources/customer/customer.ts">get</a>({ ...params }) -> CustomerGetResponse</code>
- <code title="post /v1/customer/token">client.customer.<a href="./src/resources/customer/customer.ts">token</a>({ ...params }) -> string</code>
- <code title="put /v1/customer/consent">client.customer.<a href="./src/resources/customer/customer.ts">updateConsent</a>({ ...params }) -> CustomerUpdateConsentResponse</code>

## Remote

Types:

- <code><a href="./src/resources/customer/remote.ts">RemoteUpdateResponse</a></code>
- <code><a href="./src/resources/customer/remote.ts">RemoteGetResponse</a></code>

Methods:

- <code title="patch /v1/customer/remote/{remoteId}">client.customer.remote.<a href="./src/resources/customer/remote.ts">update</a>(remoteID, { ...params }) -> RemoteUpdateResponse</code>
- <code title="get /v1/customer/remote/{remoteId}">client.customer.remote.<a href="./src/resources/customer/remote.ts">get</a>(remoteID) -> RemoteGetResponse</code>

## Profile

Types:

- <code><a href="./src/resources/customer/profile.ts">ProfileSyncResponse</a></code>

Methods:

- <code title="put /v1/customer/profile/{id}">client.customer.profile.<a href="./src/resources/customer/profile.ts">sync</a>(id, { ...params }) -> ProfileSyncResponse</code>

# Ingest

Methods:

- <code title="post /ingest/{toolId}/{ticketId}/{inputHash}/{workflowId}">client.ingest.<a href="./src/resources/ingest.ts">submit</a>(workflowID, { ...params }) -> void</code>
- <code title="post /ingest/test/{toolId}">client.ingest.<a href="./src/resources/ingest.ts">test</a>(toolID, { ...params }) -> void</code>
- <code title="post /ingest/validate">client.ingest.<a href="./src/resources/ingest.ts">validate</a>() -> void</code>

# CustomerEvents

Types:

- <code><a href="./src/resources/customer-events.ts">CustomerEventIngestResponse</a></code>
- <code><a href="./src/resources/customer-events.ts">CustomerEventCustomer</a></code>
- <code><a href="./src/resources/customer-events.ts">CustomerEventPaymentFailedData</a></code>

Methods:

- <code title="post /v1/customer-events">client.customerEvents.<a href="./src/resources/customer-events.ts">ingest</a>({ ...params }) -> CustomerEventIngestResponse</code>

# APIKeys

Types:

- <code><a href="./src/resources/api-keys.ts">APIKeyCreateResponse</a></code>
- <code><a href="./src/resources/api-keys.ts">APIKeyListResponse</a></code>
- <code><a href="./src/resources/api-keys.ts">APIKeyGetResponse</a></code>

Methods:

- <code title="post /v1/api-keys">client.apiKeys.<a href="./src/resources/api-keys.ts">create</a>({ ...params }) -> APIKeyCreateResponse</code>
- <code title="get /v1/api-keys">client.apiKeys.<a href="./src/resources/api-keys.ts">list</a>() -> APIKeyListResponse</code>
- <code title="delete /v1/api-keys/{id}">client.apiKeys.<a href="./src/resources/api-keys.ts">delete</a>(id) -> void</code>
- <code title="get /v1/api-keys/{id}">client.apiKeys.<a href="./src/resources/api-keys.ts">get</a>(id) -> APIKeyGetResponse</code>

<!-- config-api:start -->

# Concierges

Methods:

- <code title="get /v1/concierges">client.concierges.<a href="./src/resources/concierges.ts">list</a>({ ...params }) -> ConciergeListResponse</code>
- <code title="post /v1/concierges">client.concierges.<a href="./src/resources/concierges.ts">create</a>({ ...params }) -> Concierge</code>
- <code title="get /v1/concierges/{conciergeId}">client.concierges.<a href="./src/resources/concierges.ts">get</a>(conciergeId, { ...params }) -> Concierge</code>
- <code title="patch /v1/concierges/{conciergeId}">client.concierges.<a href="./src/resources/concierges.ts">update</a>(conciergeId, { ...params }) -> Concierge</code>
- <code title="delete /v1/concierges/{conciergeId}">client.concierges.<a href="./src/resources/concierges.ts">delete</a>(conciergeId) -> void</code>
- <code title="post /v1/concierges/{conciergeId}/publish">client.concierges.<a href="./src/resources/concierges.ts">publish</a>(conciergeId, { ...params }) -> Concierge</code>
- <code title="post /v1/concierges/{conciergeId}/discard-draft">client.concierges.<a href="./src/resources/concierges.ts">discardDraft</a>(conciergeId) -> Concierge</code>
- <code title="get /v1/concierges/{conciergeId}/versions">client.concierges.<a href="./src/resources/concierges.ts">listVersions</a>(conciergeId) -> ConciergeVersionListResponse</code>
- <code title="post /v1/concierges/{conciergeId}/restore">client.concierges.<a href="./src/resources/concierges.ts">restore</a>(conciergeId, { ...params }) -> Concierge</code>

# Outcomes

Methods:

- <code title="get /v1/outcomes">client.outcomes.<a href="./src/resources/outcomes.ts">list</a>({ ...params }) -> OutcomeListResponse</code>
- <code title="post /v1/outcomes">client.outcomes.<a href="./src/resources/outcomes.ts">create</a>({ ...params }) -> Outcome</code>
- <code title="get /v1/outcomes/{outcomeId}">client.outcomes.<a href="./src/resources/outcomes.ts">get</a>(outcomeId, { ...params }) -> Outcome</code>
- <code title="patch /v1/outcomes/{outcomeId}">client.outcomes.<a href="./src/resources/outcomes.ts">update</a>(outcomeId, { ...params }) -> Outcome</code>
- <code title="delete /v1/outcomes/{outcomeId}">client.outcomes.<a href="./src/resources/outcomes.ts">delete</a>(outcomeId) -> void</code>

# APIs

Methods:

- <code title="get /v1/apis">client.apis.<a href="./src/resources/apis.ts">list</a>({ ...params }) -> ApiListResponse</code>
- <code title="post /v1/apis">client.apis.<a href="./src/resources/apis.ts">create</a>({ ...params }) -> Api</code>
- <code title="get /v1/apis/{apiId}">client.apis.<a href="./src/resources/apis.ts">get</a>(apiId) -> Api</code>
- <code title="patch /v1/apis/{apiId}">client.apis.<a href="./src/resources/apis.ts">update</a>(apiId, { ...params }) -> Api</code>
- <code title="delete /v1/apis/{apiId}">client.apis.<a href="./src/resources/apis.ts">delete</a>(apiId) -> void</code>

# AuthConfigs

Methods:

- <code title="get /v1/auth-configs">client.authConfigs.<a href="./src/resources/auth-configs.ts">list</a>({ ...params }) -> AuthConfigListResponse</code>
- <code title="post /v1/auth-configs">client.authConfigs.<a href="./src/resources/auth-configs.ts">create</a>({ ...params }) -> AuthConfig</code>
- <code title="get /v1/auth-configs/{authConfigId}">client.authConfigs.<a href="./src/resources/auth-configs.ts">get</a>(authConfigId) -> AuthConfig</code>
- <code title="patch /v1/auth-configs/{authConfigId}">client.authConfigs.<a href="./src/resources/auth-configs.ts">update</a>(authConfigId, { ...params }) -> AuthConfig</code>
- <code title="delete /v1/auth-configs/{authConfigId}">client.authConfigs.<a href="./src/resources/auth-configs.ts">delete</a>(authConfigId) -> void</code>

# Tools

Methods:

- <code title="get /v1/tools">client.tools.<a href="./src/resources/tools.ts">list</a>({ ...params }) -> ToolListResponse</code>
- <code title="post /v1/tools">client.tools.<a href="./src/resources/tools.ts">create</a>({ ...params }) -> Tool</code>
- <code title="get /v1/tools/{toolId}">client.tools.<a href="./src/resources/tools.ts">get</a>(toolId, { ...params }) -> Tool</code>
- <code title="patch /v1/tools/{toolId}">client.tools.<a href="./src/resources/tools.ts">update</a>(toolId, { ...params }) -> Tool</code>
- <code title="delete /v1/tools/{toolId}">client.tools.<a href="./src/resources/tools.ts">delete</a>(toolId) -> void</code>
- <code title="post /v1/tools/{toolId}/publish">client.tools.<a href="./src/resources/tools.ts">publish</a>(toolId, { ...params }) -> Tool</code>
- <code title="get /v1/tools/{toolId}/versions">client.tools.<a href="./src/resources/tools.ts">listVersions</a>(toolId) -> ToolVersionListResponse</code>

# Guardrails

Methods:

- <code title="get /v1/guardrails">client.guardrails.<a href="./src/resources/guardrails.ts">list</a>({ ...params }) -> GuardrailListResponse</code>
- <code title="post /v1/guardrails">client.guardrails.<a href="./src/resources/guardrails.ts">create</a>({ ...params }) -> Guardrail</code>
- <code title="get /v1/guardrails/{guardrailId}">client.guardrails.<a href="./src/resources/guardrails.ts">get</a>(guardrailId, { ...params }) -> Guardrail</code>
- <code title="patch /v1/guardrails/{guardrailId}">client.guardrails.<a href="./src/resources/guardrails.ts">update</a>(guardrailId, { ...params }) -> Guardrail</code>
- <code title="delete /v1/guardrails/{guardrailId}">client.guardrails.<a href="./src/resources/guardrails.ts">delete</a>(guardrailId) -> void</code>
- <code title="post /v1/guardrails/{guardrailId}/publish">client.guardrails.<a href="./src/resources/guardrails.ts">publish</a>(guardrailId, { ...params }) -> Guardrail</code>
- <code title="post /v1/guardrails/{guardrailId}/discard-draft">client.guardrails.<a href="./src/resources/guardrails.ts">discardDraft</a>(guardrailId) -> Guardrail</code>
- <code title="get /v1/guardrails/{guardrailId}/versions">client.guardrails.<a href="./src/resources/guardrails.ts">listVersions</a>(guardrailId) -> GuardrailVersionListResponse</code>

# Channels

Methods:

- <code title="get /v1/channels">client.channels.<a href="./src/resources/channels.ts">list</a>({ ...params }) -> ChannelListResponse</code>
- <code title="post /v1/channels">client.channels.<a href="./src/resources/channels.ts">create</a>({ ...params }) -> ChatChannel & { publicKey: string }</code>
- <code title="get /v1/channels/{channelId}">client.channels.<a href="./src/resources/channels.ts">get</a>(channelId, { ...params }) -> Channel</code>
- <code title="patch /v1/channels/{channelId}">client.channels.<a href="./src/resources/channels.ts">update</a>(channelId, { ...params }) -> Channel</code>
- <code title="delete /v1/channels/{channelId}">client.channels.<a href="./src/resources/channels.ts">delete</a>(channelId) -> void</code>
- <code title="post /v1/channels/{channelId}/publish">client.channels.<a href="./src/resources/channels.ts">publish</a>(channelId, { ...params }) -> Channel</code>
- <code title="post /v1/channels/{channelId}/discard-draft">client.channels.<a href="./src/resources/channels.ts">discardDraft</a>(channelId) -> Channel</code>
- <code title="get /v1/channels/{channelId}/versions">client.channels.<a href="./src/resources/channels.ts">listVersions</a>(channelId) -> ChannelVersionListResponse</code>

# Brands

Methods:

- <code title="get /v1/brands">client.brands.<a href="./src/resources/brands.ts">list</a>({ ...params }) -> BrandListResponse</code>
- <code title="get /v1/brands/{brandId}">client.brands.<a href="./src/resources/brands.ts">get</a>(brandId) -> Brand</code>

# Skills

Methods:

- <code title="get /v1/skills">client.skills.<a href="./src/resources/skills.ts">list</a>({ ...params }) -> SkillListResponse</code>
- <code title="post /v1/skills">client.skills.<a href="./src/resources/skills.ts">create</a>({ ...params }) -> Skill</code>
- <code title="get /v1/skills/{skillId}">client.skills.<a href="./src/resources/skills.ts">get</a>(skillId, { ...params }) -> Skill</code>
- <code title="patch /v1/skills/{skillId}">client.skills.<a href="./src/resources/skills.ts">update</a>(skillId, { ...params }) -> Skill</code>
- <code title="delete /v1/skills/{skillId}">client.skills.<a href="./src/resources/skills.ts">delete</a>(skillId) -> void</code>
- <code title="post /v1/skills/{skillId}/publish">client.skills.<a href="./src/resources/skills.ts">publish</a>(skillId, { ...params }) -> Skill</code>
- <code title="post /v1/skills/{skillId}/discard-draft">client.skills.<a href="./src/resources/skills.ts">discardDraft</a>(skillId) -> Skill</code>
- <code title="get /v1/skills/{skillId}/versions">client.skills.<a href="./src/resources/skills.ts">listVersions</a>(skillId) -> SkillVersionList</code>
- <code title="post /v1/skills/{skillId}/restore">client.skills.<a href="./src/resources/skills.ts">restore</a>(skillId, { ...params }) -> Skill</code>

# Simulations

Methods:

- <code title="get /v1/simulations">client.simulations.<a href="./src/resources/simulations.ts">list</a>({ ...params }) -> SimulationListResponse</code>
- <code title="post /v1/simulations">client.simulations.<a href="./src/resources/simulations.ts">create</a>({ ...params }) -> Simulation</code>
- <code title="get /v1/simulations/{simulationId}">client.simulations.<a href="./src/resources/simulations.ts">get</a>(simulationId) -> Simulation</code>
- <code title="patch /v1/simulations/{simulationId}">client.simulations.<a href="./src/resources/simulations.ts">update</a>(simulationId, { ...params }) -> Simulation</code>
- <code title="delete /v1/simulations/{simulationId}">client.simulations.<a href="./src/resources/simulations.ts">delete</a>(simulationId) -> void</code>

# SimulationBatches

Methods:

- <code title="post /v1/simulation-batches">client.simulationBatches.<a href="./src/resources/simulation-batches.ts">create</a>({ ...params }) -> SimulationBatch</code>
- <code title="get /v1/simulation-batches/{batchId}">client.simulationBatches.<a href="./src/resources/simulation-batches.ts">get</a>(batchId) -> SimulationBatch</code>
- <code title="post /v1/simulation-batches/{batchId}/cancel">client.simulationBatches.<a href="./src/resources/simulation-batches.ts">cancel</a>(batchId) -> SimulationBatch</code>

- <code>client.simulationBatches.<a href="./src/resources/simulation-batches.ts">poll</a>(batchId) -> SimulationBatch</code>

Types: <a href="./src/resources/config-types.ts">src/resources/config-types.ts</a>

<!-- config-api:end -->
