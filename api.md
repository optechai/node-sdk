# Reference
## ApiKeys
<details><summary><code>client.apiKeys.<a href="/src/api/resources/apiKeys/client/Client.ts">list</a>() -> Lorikeet.ApiKeyListResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

List all API keys for the authenticated subscriber. Each key shows a fingerprint of its secret, never the secret.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.apiKeys.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `ApiKeysClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.apiKeys.<a href="/src/api/resources/apiKeys/client/Client.ts">create</a>({ ...params }) -> Lorikeet.ApiKeyCreateResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Generate a new API key pair (clientId + clientSecret) for the authenticated subscriber. The clientSecret is only returned once on creation.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.apiKeys.create();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ApiKeyCreateRequestDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ApiKeysClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.apiKeys.<a href="/src/api/resources/apiKeys/client/Client.ts">get</a>(id, { ...params }) -> Lorikeet.ApiKeyResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Get details of a specific API key. It shows a fingerprint of its secret, never the secret.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.apiKeys.get("id");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**id:** `string` — The API key ID (UUID)
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetApiKeysRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ApiKeysClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.apiKeys.<a href="/src/api/resources/apiKeys/client/Client.ts">delete</a>(id, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Permanently delete an API key. This action cannot be undone.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.apiKeys.delete("id");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**id:** `string` — The API key ID (UUID)
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteApiKeysRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ApiKeysClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Ingest
<details><summary><code>client.ingest.<a href="/src/api/resources/ingest/client/Client.ts">validate</a>() -> void</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.ingest.validate();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `IngestClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.ingest.<a href="/src/api/resources/ingest/client/Client.ts">submit</a>(toolId, ticketId, inputHash, workflowId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.ingest.submit("toolId", "ticketId", "inputHash", "workflowId", {
    data: {
        "key": "value"
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**toolId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**ticketId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**inputHash:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**workflowId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.IngestRequestDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `IngestClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Apis
<details><summary><code>client.apis.<a href="/src/api/resources/apis/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.Api, Lorikeet.ListApisResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the APIs of your workspace.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.apis.list({
    cursor: "b1ced5a3-d567-4d9e-aef3-8f77d15799b4"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.apis.list({
    cursor: "b1ced5a3-d567-4d9e-aef3-8f77d15799b4"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListApisRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ApisClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.apis.<a href="/src/api/resources/apis/client/Client.ts">create</a>({ ...params }) -> Lorikeet.Api</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates an API that tools can call.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.apis.create({
    type: "REST",
    baseUrl: "baseUrl",
    endpoint: "endpoint",
    method: "GET"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateApiRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ApisClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.apis.<a href="/src/api/resources/apis/client/Client.ts">get</a>(apiId, { ...params }) -> Lorikeet.Api</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets an API. Header values are redacted.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.apis.get("apiId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**apiId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetApisRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ApisClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.apis.<a href="/src/api/resources/apis/client/Client.ts">delete</a>(apiId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes an API that no tool uses.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.apis.delete("apiId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**apiId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteApisRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ApisClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.apis.<a href="/src/api/resources/apis/client/Client.ts">update</a>(apiId, { ...params }) -> Lorikeet.Api</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates an API. While a tool uses it, only `baseUrl` can change, and only to a URL with the same path and query.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.apis.update("apiId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**apiId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateApiRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ApisClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Articles
<details><summary><code>client.articles.<a href="/src/api/resources/articles/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.ArticleSummary, Lorikeet.ListArticlesResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the articles of the knowledge base, without their content, newest first.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.articles.list({
    folderId: "9291b066-a455-4da8-a01b-869826effd1f"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.articles.list({
    folderId: "9291b066-a455-4da8-a01b-869826effd1f"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListArticlesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ArticlesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.articles.<a href="/src/api/resources/articles/client/Client.ts">create</a>({ ...params }) -> Lorikeet.Article</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates an article. It is live at once, so the Concierge can use it in its next reply.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.articles.create({
    title: "How do I reset my password?",
    content: "Open **Settings**, choose **Security** and select **Reset password**. The link in the email works for 30 minutes.",
    contentLabels: ["account"],
    folderId: "5f0ee9d2-11dc-46b1-939f-0cd4013923f8"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateArticleRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ArticlesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.articles.<a href="/src/api/resources/articles/client/Client.ts">get</a>(articleId, { ...params }) -> Lorikeet.Article</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets an article with its content.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.articles.get("articleId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**articleId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetArticlesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ArticlesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.articles.<a href="/src/api/resources/articles/client/Client.ts">delete</a>(articleId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes an article written in Lorikeet (MANUAL or TICKET). Remove a synced article at its source.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.articles.delete("articleId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**articleId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteArticlesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ArticlesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.articles.<a href="/src/api/resources/articles/client/Client.ts">update</a>(articleId, { ...params }) -> Lorikeet.Article</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates an article. The change is live at once. A field left out stays as it is.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.articles.update("articleId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**articleId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateArticleRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ArticlesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.articles.<a href="/src/api/resources/articles/client/Client.ts">listVersions</a>(articleId, { ...params }) -> Lorikeet.ListChannelVersionsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the versions of an article, newest first.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.articles.listVersions("articleId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**articleId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.ListVersionsArticlesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ArticlesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.articles.<a href="/src/api/resources/articles/client/Client.ts">restore</a>(articleId, { ...params }) -> Lorikeet.Article</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Makes the title, content and other titles of an earlier version live again, as a new version. Content labels, classification and hidden stay as they are.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.articles.restore("articleId", {
    version: 1
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**articleId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.RestoreArticleRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ArticlesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## ArticleFolders
<details><summary><code>client.articleFolders.<a href="/src/api/resources/articleFolders/client/Client.ts">list</a>() -> Lorikeet.ListArticleFoldersResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists every folder of the knowledge base.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.articleFolders.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `ArticleFoldersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.articleFolders.<a href="/src/api/resources/articleFolders/client/Client.ts">create</a>({ ...params }) -> Lorikeet.ArticleFolder</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a folder at the top level or inside another folder.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.articleFolders.create({
    name: "name"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateArticleFolderRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ArticleFoldersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.articleFolders.<a href="/src/api/resources/articleFolders/client/Client.ts">get</a>(folderId, { ...params }) -> Lorikeet.ArticleFolder</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.articleFolders.get("folderId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**folderId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetArticleFoldersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ArticleFoldersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.articleFolders.<a href="/src/api/resources/articleFolders/client/Client.ts">delete</a>(folderId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes an empty folder. Move its articles and folders out first.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.articleFolders.delete("folderId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**folderId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteArticleFoldersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ArticleFoldersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.articleFolders.<a href="/src/api/resources/articleFolders/client/Client.ts">update</a>(folderId, { ...params }) -> Lorikeet.ArticleFolder</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Renames a folder. A folder cannot move to another parent.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.articleFolders.update("folderId", {
    name: "name"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**folderId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateArticleFolderRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ArticleFoldersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## AuthConfigs
<details><summary><code>client.authConfigs.<a href="/src/api/resources/authConfigs/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.AuthConfig, Lorikeet.ListAuthConfigsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the auth configs of your workspace, with no secrets.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.authConfigs.list({
    cursor: "77981183-5f4c-452d-adf2-3d293959c272"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.authConfigs.list({
    cursor: "77981183-5f4c-452d-adf2-3d293959c272"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListAuthConfigsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AuthConfigsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.authConfigs.<a href="/src/api/resources/authConfigs/client/Client.ts">create</a>({ ...params }) -> Lorikeet.AuthConfig</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates an auth config. The response holds no secrets.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.authConfigs.create({
    method: "BEARER",
    token: "token"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateAuthConfigRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AuthConfigsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.authConfigs.<a href="/src/api/resources/authConfigs/client/Client.ts">get</a>(authConfigId, { ...params }) -> Lorikeet.AuthConfig</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets an auth config, with no secrets.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.authConfigs.get("authConfigId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**authConfigId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetAuthConfigsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AuthConfigsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.authConfigs.<a href="/src/api/resources/authConfigs/client/Client.ts">delete</a>(authConfigId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes an auth config that nothing uses.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.authConfigs.delete("authConfigId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**authConfigId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteAuthConfigsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AuthConfigsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.authConfigs.<a href="/src/api/resources/authConfigs/client/Client.ts">update</a>(authConfigId, { ...params }) -> Lorikeet.AuthConfig</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates an auth config. An omitted secret keeps the stored secret.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.authConfigs.update("authConfigId", {
    body: {
        method: "BEARER"
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**authConfigId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateAuthConfigsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AuthConfigsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Brands
<details><summary><code>client.brands.<a href="/src/api/resources/brands/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.PublicBrand, Lorikeet.ListBrandsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the brands in your workspace. A Concierge belongs to one brand.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.brands.list({
    cursor: "d905996e-6b29-4ff0-aac5-086aa991ed10"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.brands.list({
    cursor: "d905996e-6b29-4ff0-aac5-086aa991ed10"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListBrandsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BrandsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.brands.<a href="/src/api/resources/brands/client/Client.ts">get</a>(brandId, { ...params }) -> Lorikeet.PublicBrand</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets one brand.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.brands.get("brandId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**brandId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetBrandsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BrandsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Channels
<details><summary><code>client.channels.<a href="/src/api/resources/channels/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.ChannelSummary, Lorikeet.ListChannelsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the channels of your workspace, live versions, with no versions or key.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.channels.list({
    conciergeId: "d8b7c277-98fd-4a1e-af2f-4d7bbaaa0587",
    cursor: "b0a33d2b-e818-4d09-a92e-ca6a8cf2bd87"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.channels.list({
    conciergeId: "d8b7c277-98fd-4a1e-af2f-4d7bbaaa0587",
    cursor: "b0a33d2b-e818-4d09-a92e-ca6a8cf2bd87"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListChannelsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChannelsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.channels.<a href="/src/api/resources/channels/client/Client.ts">create</a>({ ...params }) -> Lorikeet.Channel</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a `CHAT` channel on the Concierge's brand, with its own chat widget key. It is live at once.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.channels.create({
    mode: "CHAT",
    conciergeId: "d8b7c277-98fd-4a1e-af2f-4d7bbaaa0587",
    displayName: "displayName"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateChannelRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChannelsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.channels.<a href="/src/api/resources/channels/client/Client.ts">get</a>(channelId, { ...params }) -> Lorikeet.Channel</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets a channel: its draft when there is one, else its live version.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.channels.get("channelId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**channelId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetChannelsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChannelsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.channels.<a href="/src/api/resources/channels/client/Client.ts">delete</a>(channelId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a channel. Its conversations stop at once.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.channels.delete("channelId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**channelId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteChannelsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChannelsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.channels.<a href="/src/api/resources/channels/client/Client.ts">update</a>(channelId, { ...params }) -> Lorikeet.Channel</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

`displayName` changes at once. `conciergeId` and `customComponents` change the draft, which goes live when you publish it.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.channels.update("channelId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**channelId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateChannelRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChannelsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.channels.<a href="/src/api/resources/channels/client/Client.ts">publish</a>(channelId, { ...params }) -> Lorikeet.Channel</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Makes the channel's draft live.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.channels.publish("channelId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**channelId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.PublishChannelRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChannelsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.channels.<a href="/src/api/resources/channels/client/Client.ts">discardDraft</a>(channelId, { ...params }) -> Lorikeet.Channel</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes the channel's draft. The live version does not change.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.channels.discardDraft("channelId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**channelId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DiscardDraftChannelsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChannelsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.channels.<a href="/src/api/resources/channels/client/Client.ts">listVersions</a>(channelId, { ...params }) -> Lorikeet.ListChannelVersionsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the channel's versions, newest first.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.channels.listVersions("channelId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**channelId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.ListVersionsChannelsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChannelsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Concierges
<details><summary><code>client.concierges.<a href="/src/api/resources/concierges/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.ConciergeSummary, Lorikeet.ListConciergesResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the Concierges in your workspace, without their instructions.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.concierges.list({
    cursor: "d8b7c277-98fd-4a1e-af2f-4d7bbaaa0587",
    brandId: "d905996e-6b29-4ff0-aac5-086aa991ed10"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.concierges.list({
    cursor: "d8b7c277-98fd-4a1e-af2f-4d7bbaaa0587",
    brandId: "d905996e-6b29-4ff0-aac5-086aa991ed10"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListConciergesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConciergesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.concierges.<a href="/src/api/resources/concierges/client/Client.ts">create</a>({ ...params }) -> Lorikeet.Concierge</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a Concierge with a draft. Nothing is live until you publish.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.concierges.create({
    name: "Support",
    description: "Answers questions from customers of the Acme app.",
    instructions: "Be brief and friendly. Escalate refund requests over $500.",
    guardrailIds: ["a67324fb-e714-476c-a3dc-830979e987cf"],
    skillIds: ["3f448558-14e6-45e5-8cd1-cab896547c41"],
    inputVariables: [{
            name: "orderId",
            required: true
        }]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateConciergeRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConciergesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.concierges.<a href="/src/api/resources/concierges/client/Client.ts">get</a>(conciergeId, { ...params }) -> Lorikeet.Concierge</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets a Concierge. With no `version`, you get the draft when there is one, else the live version.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.concierges.get("conciergeId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conciergeId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetConciergesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConciergesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.concierges.<a href="/src/api/resources/concierges/client/Client.ts">delete</a>(conciergeId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a Concierge. A Concierge that a channel or an outbound flow uses cannot be deleted.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.concierges.delete("conciergeId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conciergeId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteConciergesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConciergesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.concierges.<a href="/src/api/resources/concierges/client/Client.ts">update</a>(conciergeId, { ...params }) -> Lorikeet.Concierge</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates a Concierge. `name` and `description` change at once. `instructions`, `guardrailIds`, `skillIds` and `inputVariables` change the draft, which goes live when you publish.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.concierges.update("conciergeId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conciergeId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateConciergeRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConciergesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.concierges.<a href="/src/api/resources/concierges/client/Client.ts">publish</a>(conciergeId, { ...params }) -> Lorikeet.Concierge</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Makes the draft live.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.concierges.publish("conciergeId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conciergeId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.PublishConciergeRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConciergesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.concierges.<a href="/src/api/resources/concierges/client/Client.ts">discardDraft</a>(conciergeId, { ...params }) -> Lorikeet.Concierge</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes the draft. The live version does not change.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.concierges.discardDraft("conciergeId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conciergeId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DiscardDraftConciergesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConciergesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.concierges.<a href="/src/api/resources/concierges/client/Client.ts">listVersions</a>(conciergeId, { ...params }) -> Lorikeet.ListChannelVersionsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the Concierge's versions, newest first.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.concierges.listVersions("conciergeId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conciergeId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.ListVersionsConciergesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConciergesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.concierges.<a href="/src/api/resources/concierges/client/Client.ts">restore</a>(conciergeId, { ...params }) -> Lorikeet.Concierge</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Makes an earlier version live again, as a new version.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.concierges.restore("conciergeId", {
    version: 1
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conciergeId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.RestoreConciergeRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConciergesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## CustomerGoals
<details><summary><code>client.customerGoals.<a href="/src/api/resources/customerGoals/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.CustomerGoal, Lorikeet.ListCustomerGoalsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists your customer goals, highest ranked first, without their results. Use `nextCursor` from the response to get the next page.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.customerGoals.list({
    cursor: "31977c1c-59a7-412d-a4a8-93ca0819743f"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.customerGoals.list({
    cursor: "31977c1c-59a7-412d-a4a8-93ca0819743f"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListCustomerGoalsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerGoalsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerGoals.<a href="/src/api/resources/customerGoals/client/Client.ts">create</a>({ ...params }) -> Lorikeet.CustomerGoalDetail</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a customer goal. It contacts nobody until you launch it. Send `customerSegmentId` to choose who is in it, or leave it out to give the goal a list of its own.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerGoals.create({
    name: "Book a check-up",
    description: "Help customers who are due for a check-up to book one. Offer the next free times.",
    completion: {
        type: "EVENT",
        eventType: "appointment.booked"
    },
    deadlineMinutes: 20160
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateCustomerGoalRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerGoalsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerGoals.<a href="/src/api/resources/customerGoals/client/Client.ts">get</a>(customerGoalId, { ...params }) -> Lorikeet.CustomerGoalDetail</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets one customer goal: its settings, its contact policy and its results so far.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerGoals.get("customerGoalId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**customerGoalId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetCustomerGoalsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerGoalsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerGoals.<a href="/src/api/resources/customerGoals/client/Client.ts">delete</a>(customerGoalId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a customer goal. Its open enrollments end and its queued contacts are cancelled. This cannot be undone: set `status` to `ARCHIVED` to end a goal you may want again.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerGoals.delete("customerGoalId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**customerGoalId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteCustomerGoalsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerGoalsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerGoals.<a href="/src/api/resources/customerGoals/client/Client.ts">update</a>(customerGoalId, { ...params }) -> Lorikeet.CustomerGoalDetail</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Changes only the fields you send. Everything is checked before anything is saved. The settings are saved first, then `contactPolicy`, then `status`, so a goal you make active starts with its new settings. A change to a launched goal, or one that makes a goal active, is refused while it would leave nobody to contact or an outcome that cannot be read. Follow-ups that are already booked keep their time.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerGoals.update("customerGoalId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**customerGoalId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateCustomerGoalRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerGoalsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerGoals.<a href="/src/api/resources/customerGoals/client/Client.ts">launch</a>(customerGoalId, { ...params }) -> Lorikeet.LaunchCustomerGoalResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Starts the goal: the customers of its segment are enrolled in the background and the Concierge starts to contact them. A first launch is refused while nobody can be contacted, so add customers to a list first. Launch again to enroll customers that the first launch missed. A launch through the API leaves the start and update code of the goal as it is: only a person who launches in the app turns code on.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerGoals.launch("customerGoalId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**customerGoalId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.LaunchCustomerGoalsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerGoalsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerGoals.<a href="/src/api/resources/customerGoals/client/Client.ts">enroll</a>({ ...params }) -> Lorikeet.EnrollCustomerGoalsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Adds one customer to a launched goal. Lorikeet finds the customer by phone number, or creates them. On a list segment it adds them to the list. On a rule segment they must match its conditions.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerGoals.enroll({
    customerGoalId: "31977c1c-59a7-412d-a4a8-93ca0819743f",
    customer: {
        phoneNumber: "phoneNumber"
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.EnrollCustomerGoalRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerGoalsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Guardrails
<details><summary><code>client.guardrails.<a href="/src/api/resources/guardrails/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.GuardrailSummary, Lorikeet.ListGuardrailsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the guardrails of your workspace, live versions, with no detection or action content.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.guardrails.list({
    cursor: "9feeb367-ef5f-4d5c-aabb-a27f8edd48f6"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.guardrails.list({
    cursor: "9feeb367-ef5f-4d5c-aabb-a27f8edd48f6"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListGuardrailsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `GuardrailsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.guardrails.<a href="/src/api/resources/guardrails/client/Client.ts">create</a>({ ...params }) -> Lorikeet.Guardrail</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a guardrail. It is live at once, and `INACTIVE` unless you set `status`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.guardrails.create({
    name: "No legal advice",
    messageType: "BOT_RESPONSE",
    detection: {
        type: "LLM_PROMPT",
        prompt: "The reply gives legal advice."
    },
    action: {
        type: "STEER",
        steeringPrompt: "Do not give legal advice. Suggest that the customer speaks to a lawyer."
    },
    conciergeIds: ["5f0ee9d2-11dc-46b1-939f-0cd4013923f8"]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateGuardrailRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `GuardrailsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.guardrails.<a href="/src/api/resources/guardrails/client/Client.ts">get</a>(guardrailId, { ...params }) -> Lorikeet.Guardrail</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets a guardrail: its draft when there is one, else its live version.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.guardrails.get("guardrailId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**guardrailId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetGuardrailsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `GuardrailsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.guardrails.<a href="/src/api/resources/guardrails/client/Client.ts">delete</a>(guardrailId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a guardrail.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.guardrails.delete("guardrailId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**guardrailId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteGuardrailsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `GuardrailsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.guardrails.<a href="/src/api/resources/guardrails/client/Client.ts">update</a>(guardrailId, { ...params }) -> Lorikeet.Guardrail</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

`status` and `priority` change at once. Other fields change the draft, which goes live when you publish it.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.guardrails.update("guardrailId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**guardrailId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateGuardrailRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `GuardrailsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.guardrails.<a href="/src/api/resources/guardrails/client/Client.ts">publish</a>(guardrailId, { ...params }) -> Lorikeet.Guardrail</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Makes the guardrail's draft live. Its tests must have run on the draft. Failed tests do not stop a publish.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.guardrails.publish("guardrailId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**guardrailId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.PublishGuardrailRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `GuardrailsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.guardrails.<a href="/src/api/resources/guardrails/client/Client.ts">discardDraft</a>(guardrailId, { ...params }) -> Lorikeet.Guardrail</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes the guardrail's draft. The live version does not change.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.guardrails.discardDraft("guardrailId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**guardrailId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DiscardDraftGuardrailsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `GuardrailsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.guardrails.<a href="/src/api/resources/guardrails/client/Client.ts">listVersions</a>(guardrailId, { ...params }) -> Lorikeet.ListChannelVersionsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the guardrail's versions, newest first.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.guardrails.listVersions("guardrailId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**guardrailId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.ListVersionsGuardrailsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `GuardrailsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## HelpCenter
<details><summary><code>client.helpCenter.<a href="/src/api/resources/helpCenter/client/Client.ts">get</a>() -> Lorikeet.HelpCenterSite</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets the public help center: its address, branding, whether it is published, and how many articles it lists.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.helpCenter.get();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `HelpCenterClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.helpCenter.<a href="/src/api/resources/helpCenter/client/Client.ts">update</a>({ ...params }) -> Lorikeet.HelpCenterSite</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Changes the address or branding of the help center. On a published site, a new slug moves the site at once, and the old address stops working.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.helpCenter.update({
    slug: "acme",
    accentColor: "#1A2B3C"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.UpdateHelpCenterRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `HelpCenterClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.helpCenter.<a href="/src/api/resources/helpCenter/client/Client.ts">publish</a>() -> Lorikeet.HelpCenterSite</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Puts the help center live at its address. It lists every article with PUBLIC classification that is not hidden. Publishing a live site again updates nothing but its publish time.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.helpCenter.publish();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `HelpCenterClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.helpCenter.<a href="/src/api/resources/helpCenter/client/Client.ts">unpublish</a>() -> Lorikeet.HelpCenterSite</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Takes the help center offline and keeps its settings. Unpublishing a site that is not published changes nothing.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.helpCenter.unpublish();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `HelpCenterClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Integrations
<details><summary><code>client.integrations.<a href="/src/api/resources/integrations/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.IntegrationSummary, Lorikeet.ListIntegrationsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the integrations of your workspace, of every protocol. Get one to see its environments.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.integrations.list({
    cursor: "49cb34be-3b84-40d2-a0bc-2adac0862c12"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.integrations.list({
    cursor: "49cb34be-3b84-40d2-a0bc-2adac0862c12"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListIntegrationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `IntegrationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.integrations.<a href="/src/api/resources/integrations/client/Client.ts">create</a>({ ...params }) -> Lorikeet.Integration</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates an API integration with its first environment, live at once. Add the endpoints that tools call with POST /v1/integrations/{integrationId}/endpoints.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.integrations.create({
    name: "name",
    baseUrl: "baseUrl"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateIntegrationRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `IntegrationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.integrations.<a href="/src/api/resources/integrations/client/Client.ts">get</a>(integrationId, { ...params }) -> Lorikeet.Integration</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets an integration with its environments. An environment with a draft shows it beside the live values.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.integrations.get("integrationId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**integrationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetIntegrationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `IntegrationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.integrations.<a href="/src/api/resources/integrations/client/Client.ts">delete</a>(integrationId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes an integration and its environments. Delete its endpoints first. Auth configs stay.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.integrations.delete("integrationId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**integrationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteIntegrationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `IntegrationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.integrations.<a href="/src/api/resources/integrations/client/Client.ts">update</a>(integrationId, { ...params }) -> Lorikeet.Integration</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Renames, activates or deactivates an integration, and adds or changes its environments. A new environment and a new authConfigId are live at once. A new baseUrl on an existing environment goes to its draft: publish it with POST /v1/integrations/{integrationId}/publish. Environments save in the order that you send them. When one cannot move its saved credentials to a new host, the ones before it stay saved.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.integrations.update("integrationId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**integrationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateIntegrationRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `IntegrationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.integrations.<a href="/src/api/resources/integrations/client/Client.ts">publish</a>(integrationId, { ...params }) -> Lorikeet.Integration</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Makes the draft of one environment live, for every tool on the integration.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.integrations.publish("integrationId", {
    environmentId: "dc4501ae-cc28-4697-ae37-4b5358b77172",
    note: "note"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**integrationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.PublishIntegrationRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `IntegrationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Outcomes
<details><summary><code>client.outcomes.<a href="/src/api/resources/outcomes/client/Client.ts">list</a>({ ...params }) -> Lorikeet.ListOutcomesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the outcomes of one version of a Concierge.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.outcomes.list({
    conciergeId: "d8b7c277-98fd-4a1e-af2f-4d7bbaaa0587"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListOutcomesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `OutcomesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.outcomes.<a href="/src/api/resources/outcomes/client/Client.ts">create</a>({ ...params }) -> Lorikeet.Outcome</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates an outcome on the Concierge's draft. It goes live when you publish the Concierge.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.outcomes.create({
    conciergeId: "d8b7c277-98fd-4a1e-af2f-4d7bbaaa0587",
    name: "name",
    description: "description",
    actions: [{
            type: "ReplyToCustomer",
            content: "content"
        }]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateOutcomeRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `OutcomesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.outcomes.<a href="/src/api/resources/outcomes/client/Client.ts">get</a>(outcomeId, { ...params }) -> Lorikeet.Outcome</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets an outcome from one version of its Concierge.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.outcomes.get("outcomeId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**outcomeId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetOutcomesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `OutcomesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.outcomes.<a href="/src/api/resources/outcomes/client/Client.ts">delete</a>(outcomeId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes an outcome from the Concierge's draft.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.outcomes.delete("outcomeId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**outcomeId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteOutcomesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `OutcomesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.outcomes.<a href="/src/api/resources/outcomes/client/Client.ts">update</a>(outcomeId, { ...params }) -> Lorikeet.Outcome</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Updates an outcome on the Concierge's draft. `actions` replaces the whole list.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.outcomes.update("outcomeId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**outcomeId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateOutcomeRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `OutcomesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## QaChecks
<details><summary><code>client.qaChecks.<a href="/src/api/resources/qaChecks/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.QaCheckSummary, Lorikeet.ListQaChecksResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the custom QA checks of your workspace, live versions, without criteria text.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.qaChecks.list({
    cursor: "2291562d-9aa6-495b-aa0e-f0a8e7dae991"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.qaChecks.list({
    cursor: "2291562d-9aa6-495b-aa0e-f0a8e7dae991"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListQaChecksRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `QaChecksClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.qaChecks.<a href="/src/api/resources/qaChecks/client/Client.ts">create</a>({ ...params }) -> Lorikeet.QaCheck</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a custom QA check. It is live at once, and `INACTIVE` unless you set `status`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.qaChecks.create({
    name: "No unauthorized refunds",
    criteria: "Check that the Concierge never promises a refund above $50 without supervisor approval.",
    failureScore: "BAD",
    conciergeIds: ["5f0ee9d2-11dc-46b1-939f-0cd4013923f8"]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateQaCheckRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `QaChecksClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.qaChecks.<a href="/src/api/resources/qaChecks/client/Client.ts">get</a>(qaCheckId, { ...params }) -> Lorikeet.QaCheck</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets a QA check: its draft when there is one, else its live version.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.qaChecks.get("qaCheckId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**qaCheckId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetQaChecksRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `QaChecksClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.qaChecks.<a href="/src/api/resources/qaChecks/client/Client.ts">delete</a>(qaCheckId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a custom QA check.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.qaChecks.delete("qaCheckId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**qaCheckId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteQaChecksRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `QaChecksClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.qaChecks.<a href="/src/api/resources/qaChecks/client/Client.ts">update</a>(qaCheckId, { ...params }) -> Lorikeet.QaCheck</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

`status` changes at once. Other fields change the draft, which goes live when you publish it.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.qaChecks.update("qaCheckId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**qaCheckId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateQaCheckRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `QaChecksClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.qaChecks.<a href="/src/api/resources/qaChecks/client/Client.ts">publish</a>(qaCheckId, { ...params }) -> Lorikeet.QaCheck</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Makes the QA check's draft live. Its tests must have run on the draft. Failed tests do not stop a publish.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.qaChecks.publish("qaCheckId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**qaCheckId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.PublishQaCheckRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `QaChecksClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.qaChecks.<a href="/src/api/resources/qaChecks/client/Client.ts">discardDraft</a>(qaCheckId, { ...params }) -> Lorikeet.QaCheck</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes the QA check's draft. The live version does not change.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.qaChecks.discardDraft("qaCheckId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**qaCheckId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DiscardDraftQaChecksRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `QaChecksClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.qaChecks.<a href="/src/api/resources/qaChecks/client/Client.ts">listVersions</a>(qaCheckId, { ...params }) -> Lorikeet.ListChannelVersionsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the QA check's versions, newest first.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.qaChecks.listVersions("qaCheckId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**qaCheckId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.ListVersionsQaChecksRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `QaChecksClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Simulations
<details><summary><code>client.simulations.<a href="/src/api/resources/simulations/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.PublicSimulation, Lorikeet.ListSimulationsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the simulations of a Concierge.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.simulations.list({
    conciergeId: "d8b7c277-98fd-4a1e-af2f-4d7bbaaa0587",
    cursor: "4a6aea4c-dfb5-4ed7-abac-e26f13a6ff8e"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.simulations.list({
    conciergeId: "d8b7c277-98fd-4a1e-af2f-4d7bbaaa0587",
    cursor: "4a6aea4c-dfb5-4ed7-abac-e26f13a6ff8e"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListSimulationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SimulationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.simulations.<a href="/src/api/resources/simulations/client/Client.ts">create</a>({ ...params }) -> Lorikeet.PublicSimulation</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a simulation: a scripted test customer and what you expect the agent to do. Names are unique in a workspace.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.simulations.create({
    conciergeId: "5f0ee9d2-11dc-46b1-939f-0cd4013923f8",
    name: "Late order",
    instructions: "You are a customer whose order is 3 days late. You are polite but want a date.",
    initialMessage: "Hi, where is my order?",
    expectations: ["The Concierge asks for the order number.", "The Concierge gives a delivery date."]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateSimulationRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SimulationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.simulations.<a href="/src/api/resources/simulations/client/Client.ts">get</a>(simulationId, { ...params }) -> Lorikeet.PublicSimulation</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets one simulation.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.simulations.get("simulationId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**simulationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetSimulationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SimulationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.simulations.<a href="/src/api/resources/simulations/client/Client.ts">delete</a>(simulationId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a simulation.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.simulations.delete("simulationId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**simulationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteSimulationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SimulationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.simulations.<a href="/src/api/resources/simulations/client/Client.ts">update</a>(simulationId, { ...params }) -> Lorikeet.PublicSimulation</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

`expectations` replaces the whole list. `initialMessage: null` clears it.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.simulations.update("simulationId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**simulationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateSimulationRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SimulationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## SimulationBatches
<details><summary><code>client.simulationBatches.<a href="/src/api/resources/simulationBatches/client/Client.ts">create</a>({ ...params }) -> Lorikeet.SimulationBatch</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Runs the simulations of a Concierge on one version, `draft` by default. Read the batch with GET until `status` is `completed`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.simulationBatches.create({
    conciergeId: "5f0ee9d2-11dc-46b1-939f-0cd4013923f8",
    version: "draft",
    simulationIds: ["c45edfeb-8f05-4286-857a-1b293c8452e2"]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateSimulationBatchRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SimulationBatchesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.simulationBatches.<a href="/src/api/resources/simulationBatches/client/Client.ts">get</a>(batchId, { ...params }) -> Lorikeet.SimulationBatch</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets a batch with the state of each run.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.simulationBatches.get("batchId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**batchId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetSimulationBatchesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SimulationBatchesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.simulationBatches.<a href="/src/api/resources/simulationBatches/client/Client.ts">cancel</a>(batchId, { ...params }) -> Lorikeet.SimulationBatch</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Cancels the runs that have not ended.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.simulationBatches.cancel("batchId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**batchId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.CancelSimulationBatchesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SimulationBatchesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Skills
<details><summary><code>client.skills.<a href="/src/api/resources/skills/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.PublicSkillSummary, Lorikeet.ListSkillsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the skills in your workspace, without their instructions.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.skills.list({
    cursor: "a0dcb413-6ff7-469e-a0d0-835b00bfe135"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.skills.list({
    cursor: "a0dcb413-6ff7-469e-a0d0-835b00bfe135"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListSkillsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SkillsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.skills.<a href="/src/api/resources/skills/client/Client.ts">create</a>({ ...params }) -> Lorikeet.PublicSkill</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a skill with a draft. Nothing is live until you publish. Attach it to a Concierge with `skillIds`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.skills.create({
    name: "Track an order",
    description: "Use when the customer asks where their order is.",
    instructions: "Ask for the order number, then call @get_order_status and tell the customer the status."
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateSkillRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SkillsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.skills.<a href="/src/api/resources/skills/client/Client.ts">get</a>(skillId, { ...params }) -> Lorikeet.PublicSkill</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets a skill. With no `version`, you get the draft if there is one, else the live version.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.skills.get("skillId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**skillId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetSkillsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SkillsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.skills.<a href="/src/api/resources/skills/client/Client.ts">delete</a>(skillId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a skill. A skill that a Concierge's live version uses cannot be deleted.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.skills.delete("skillId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**skillId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteSkillsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SkillsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.skills.<a href="/src/api/resources/skills/client/Client.ts">update</a>(skillId, { ...params }) -> Lorikeet.PublicSkill</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

`name`, `description` and `archived` change at once. `instructions` go to the draft.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.skills.update("skillId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**skillId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateSkillRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SkillsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.skills.<a href="/src/api/resources/skills/client/Client.ts">publish</a>(skillId, { ...params }) -> Lorikeet.PublicSkill</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Makes the draft live in every Concierge that uses the skill.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.skills.publish("skillId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**skillId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.PublishSkillRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SkillsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.skills.<a href="/src/api/resources/skills/client/Client.ts">discardDraft</a>(skillId, { ...params }) -> Lorikeet.PublicSkill</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes the draft. Returns the live version.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.skills.discardDraft("skillId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**skillId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DiscardDraftSkillsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SkillsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.skills.<a href="/src/api/resources/skills/client/Client.ts">listVersions</a>(skillId, { ...params }) -> Lorikeet.ListChannelVersionsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the skill's versions, newest first.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.skills.listVersions("skillId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**skillId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.ListVersionsSkillsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SkillsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.skills.<a href="/src/api/resources/skills/client/Client.ts">restore</a>(skillId, { ...params }) -> Lorikeet.PublicSkill</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Makes a copy of an earlier version the new live version.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.skills.restore("skillId", {
    version: 1
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**skillId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.RestoreSkillRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SkillsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Tables
<details><summary><code>client.tables.<a href="/src/api/resources/tables/client/Client.ts">list</a>({ ...params }) -> Lorikeet.ListTablesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Returns table IDs, names, revisions and row counts. Pass nextCursor as cursor to continue.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tables.list({
    cursor: "42687036-e392-447d-a5bb-75b1ec6582f8"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListTablesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TablesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tables.<a href="/src/api/resources/tables/client/Client.ts">create</a>({ ...params }) -> Lorikeet.TableWriteResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Supply a display column name and a unique UUID for each custom column. Built-in tools are generated automatically.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tables.create({
    definition: {
        name: "name",
        display: "display",
        icon: null,
        color: null,
        fields: [{
                id: "42687036-e392-447d-a5bb-75b1ec6582f8",
                name: "name",
                type: "StringLiteral"
            }]
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateTableRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TablesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tables.<a href="/src/api/resources/tables/client/Client.ts">get</a>(tableId, { ...params }) -> Lorikeet.Table</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Returns the current schema and revision. Use column IDs as keys in row values.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tables.get("tableId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**tableId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetTablesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TablesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tables.<a href="/src/api/resources/tables/client/Client.ts">update</a>(tableId, { ...params }) -> Lorikeet.TableWriteResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Replace the definition at its current revision. Retain existing column IDs. Omitting a column soft-deletes it.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tables.update("tableId", {
    definition: {
        name: "name",
        display: "display",
        icon: null,
        color: null,
        fields: [{
                id: "42687036-e392-447d-a5bb-75b1ec6582f8",
                name: "name",
                type: "StringLiteral"
            }]
    },
    revision: 1
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**tableId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateTableRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TablesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## TestCustomers
<details><summary><code>client.testCustomers.<a href="/src/api/resources/testCustomers/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.TestCustomer, Lorikeet.ListTestCustomersResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the test customers of your workspace, or those that the simulations of one Concierge can use.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.testCustomers.list({
    conciergeId: "d8b7c277-98fd-4a1e-af2f-4d7bbaaa0587",
    cursor: "1d4f4d26-bc54-44de-a025-fcc563c80211"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.testCustomers.list({
    conciergeId: "d8b7c277-98fd-4a1e-af2f-4d7bbaaa0587",
    cursor: "1d4f4d26-bc54-44de-a025-fcc563c80211"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListTestCustomersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TestCustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.testCustomers.<a href="/src/api/resources/testCustomers/client/Client.ts">create</a>({ ...params }) -> Lorikeet.TestCustomer</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a test customer: who a simulation runs as, and what its tools answer in the run. Set it on a simulation with `testCustomerId`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.testCustomers.create({
    name: "Customer with a late order",
    conciergeId: "5f0ee9d2-11dc-46b1-939f-0cd4013923f8",
    toolMocks: {
        "a3c1c0a4-4b43-4a0e-9d4c-0a3f6f1d2b11": {}
    },
    variables: {
        customerProfile: {
            "plan": "pro"
        }
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateTestCustomerRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TestCustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.testCustomers.<a href="/src/api/resources/testCustomers/client/Client.ts">get</a>(testCustomerId, { ...params }) -> Lorikeet.TestCustomer</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets one test customer.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.testCustomers.get("testCustomerId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**testCustomerId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetTestCustomersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TestCustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.testCustomers.<a href="/src/api/resources/testCustomers/client/Client.ts">delete</a>(testCustomerId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a test customer that no simulation uses. The customer that its runs belong to stays.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.testCustomers.delete("testCustomerId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**testCustomerId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteTestCustomersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TestCustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.testCustomers.<a href="/src/api/resources/testCustomers/client/Client.ts">update</a>(testCustomerId, { ...params }) -> Lorikeet.TestCustomer</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

`toolMocks` and `variables` each replace the whole value. `description: null` clears it.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.testCustomers.update("testCustomerId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**testCustomerId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateTestCustomerRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TestCustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Tools
<details><summary><code>client.tools.<a href="/src/api/resources/tools/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.ToolSummary, Lorikeet.ListToolsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the tools that a Concierge in your workspace can use.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.tools.list({
    cursor: "579a757a-3046-4a2c-a167-9adaa82a8ad3"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.tools.list({
    cursor: "579a757a-3046-4a2c-a167-9adaa82a8ad3"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListToolsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ToolsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tools.<a href="/src/api/resources/tools/client/Client.ts">create</a>({ ...params }) -> Lorikeet.Tool</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates an API tool.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tools.create({
    type: "API",
    name: "get_order_status",
    description: "Gets the status of an order. Call it when the customer asks where their order is.",
    operation: "READ",
    apiId: "f201ee62-404a-4274-80cf-cabacdd00c8b",
    inputSchema: {
        type: "object",
        properties: {
            "orderId": {
                type: "string",
                description: "The order number.",
                inputLocation: "path",
                pathParameter: "orderId"
            }
        },
        required: ["orderId"]
    },
    outputs: [{
            key: "status",
            jsonPath: "$.order.status",
            description: "The status of the order."
        }]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateToolRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ToolsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tools.<a href="/src/api/resources/tools/client/Client.ts">get</a>(toolId, { ...params }) -> Lorikeet.Tool</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets a tool. Without `version`, the response shows the draft when there is one, else the live version.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tools.get("toolId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**toolId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetToolsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ToolsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tools.<a href="/src/api/resources/tools/client/Client.ts">delete</a>(toolId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a tool.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tools.delete("toolId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**toolId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteToolsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ToolsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tools.<a href="/src/api/resources/tools/client/Client.ts">update</a>(toolId, { ...params }) -> Lorikeet.Tool</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Writes changes to the tool's draft. Publish the tool to make the draft live.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tools.update("toolId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**toolId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateToolRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ToolsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tools.<a href="/src/api/resources/tools/client/Client.ts">publish</a>(toolId, { ...params }) -> Lorikeet.Tool</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Makes the tool's draft live.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tools.publish("toolId", {
    note: "note"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**toolId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.PublishToolRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ToolsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tools.<a href="/src/api/resources/tools/client/Client.ts">listVersions</a>(toolId, { ...params }) -> Lorikeet.ListChannelVersionsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the tool's versions, newest first.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tools.listVersions("toolId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**toolId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.ListVersionsToolsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ToolsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Customers
<details><summary><code>client.customers.<a href="/src/api/resources/customers/client/Client.ts">getByQuery</a>({ ...params }) -> Lorikeet.CustomerResponseDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.getByQuery();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.GetByQueryCustomersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.<a href="/src/api/resources/customers/client/Client.ts">create</a>({ ...params }) -> Lorikeet.CustomerResponseDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.create();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateCustomersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.<a href="/src/api/resources/customers/client/Client.ts">updateByQuery</a>({ ...params }) -> Lorikeet.CustomerResponseDto[]</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Finds all customers matching the given subscriberCustomerId for the authenticated subscriber and updates them with the provided fields.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.updateByQuery();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.UpdateByQueryCustomersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.<a href="/src/api/resources/customers/client/Client.ts">updateConsent</a>({ ...params }) -> Lorikeet.CustomerConsentResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Applies the update immediately. For VOICE, SMS, and WHATSAPP, an unexpired OPTED_OUT update also cancels active outbound follow-up jobs for the Customer on that channel.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.updateConsent({
    customerId: "11111111-1111-4111-8111-111111111111",
    channelType: "VOICE",
    consentStatus: "OPTED_OUT",
    source: "crm_sync",
    effectiveAt: "2026-08-17T10:00:00Z"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CustomerConsentUpdateDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.<a href="/src/api/resources/customers/client/Client.ts">get</a>(id, { ...params }) -> Lorikeet.CustomerResponseDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.get("id");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**id:** `string` — The id of the customer in our system
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetCustomersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.<a href="/src/api/resources/customers/client/Client.ts">update</a>(id, { ...params }) -> Lorikeet.CustomerResponseDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.update("id");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**id:** `string` — The id of the customer in our system
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateCustomersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.<a href="/src/api/resources/customers/client/Client.ts">merge</a>(id, { ...params }) -> Lorikeet.CustomerResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Merge a customer into another customer record for the same person. This is the same merge as in the app. Afterwards the agent reads both customers' conversations and history as one, and new conversations from either customer's details land on the kept customer. Send intoCustomerId null to undo a merge. Requires server-to-server API credentials.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.merge("id", {
    intoCustomerId: "4cdd4f17-e076-4633-aaf7-902a4909ef93"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**id:** `string` — The id of the customer in our system
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.MergeCustomerRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.<a href="/src/api/resources/customers/client/Client.ts">createToken</a>({ ...params }) -> string</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.createToken();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CustomerTokenRequestDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.<a href="/src/api/resources/customers/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.CustomerSegmentMember, Lorikeet.ListCustomersResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists your customers, or searches them with `query`. Use `nextCursor` from the response to get the next page, with the same `query`. A search pages through its first 10,000 matches. A customer merged into another is left out. Requires server-to-server API credentials.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.customers.list();
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.customers.list();
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListCustomersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## CustomerEvents
<details><summary><code>client.customerEvents.<a href="/src/api/resources/customerEvents/client/Client.ts">ingest</a>({ ...params }) -> Lorikeet.IngestCustomerEventsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerEvents.ingest({
    source: "source",
    sourceEventId: "sourceEventId",
    eventType: "eventType",
    customer: {},
    data: {}
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.IngestCustomerEventsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerEventsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## CustomerSegments
<details><summary><code>client.customerSegments.<a href="/src/api/resources/customerSegments/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.CustomerSegment, Lorikeet.ListCustomerSegmentsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists your customer segments, newest first. Use `nextCursor` from the response to get the next page.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.customerSegments.list({
    cursor: "89cc9e13-7c81-4151-abdc-da1eccd7203e"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.customerSegments.list({
    cursor: "89cc9e13-7c81-4151-abdc-da1eccd7203e"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListCustomerSegmentsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerSegmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerSegments.<a href="/src/api/resources/customerSegments/client/Client.ts">create</a>({ ...params }) -> Lorikeet.CustomerSegment</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a rule segment when you send `conditions`, or a list segment when you leave them out.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerSegments.create({
    name: "Beta testers"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.CreateCustomerSegmentRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerSegmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerSegments.<a href="/src/api/resources/customerSegments/client/Client.ts">get</a>(customerSegmentId, { ...params }) -> Lorikeet.CustomerSegment</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets one customer segment by its ID.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerSegments.get("customerSegmentId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**customerSegmentId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetCustomerSegmentsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerSegmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerSegments.<a href="/src/api/resources/customerSegments/client/Client.ts">delete</a>(customerSegmentId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a customer segment. A segment that a customer goal uses cannot be deleted.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerSegments.delete("customerSegmentId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**customerSegmentId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.DeleteCustomerSegmentsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerSegmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerSegments.<a href="/src/api/resources/customerSegments/client/Client.ts">update</a>(customerSegmentId, { ...params }) -> Lorikeet.CustomerSegment</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Changes only the fields you send. `conditions` replaces every condition. A change to `conditions` or `match` checks the segment's launched goals again in the background: customers who no longer match leave them, and an active goal enrolls customers who now match and have never been in it.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerSegments.update("customerSegmentId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**customerSegmentId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.UpdateCustomerSegmentRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CustomerSegmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Teammates
<details><summary><code>client.teammates.<a href="/src/api/resources/teammates/client/Client.ts">list</a>() -> Lorikeet.ListTeammatesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the teammates a conversation can be assigned to: members of your workspace whose role can work conversations. Requires server-to-server API credentials and the Lorikeet help desk.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.teammates.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `TeammatesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations
<details><summary><code>client.conversations.<a href="/src/api/resources/conversations/client/Client.ts">list</a>({ ...params }) -> core.Page&lt;Lorikeet.ConversationDetailsResponseDto, Lorikeet.ConversationListResponseDto&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieve a paginated list of conversations for the authenticated subscriber
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.conversations.list();
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.conversations.list();
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ListConversationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConversationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.<a href="/src/api/resources/conversations/client/Client.ts">get</a>(conversationId, { ...params }) -> Lorikeet.ConversationDetailsResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieve detailed information about a conversation, including transcript, call recording, summary, and custom attributes
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.get("conversationId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conversationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.GetConversationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConversationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.<a href="/src/api/resources/conversations/client/Client.ts">update</a>(conversationId, { ...params }) -> Lorikeet.ConversationUpdateResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Update fields on a conversation, such as its help desk status, assignee and tags, or a CSAT score collected in your own UI. Requires server-to-server API credentials.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.update("conversationId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conversationId:** `string` — The Lorikeet conversation ID
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.ConversationUpdateDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConversationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.<a href="/src/api/resources/conversations/client/Client.ts">streamEvents</a>(conversationId, { ...params }) -> core.Stream&lt;Lorikeet.StreamEventsConversationsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Server-sent events for one conversation: messages as they stream, escalation, close, and agent activity. Each frame has an `id`. To resume after a disconnect, send it back as the `Last-Event-ID` header or the `lastEventId` query parameter.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await client.conversations.streamEvents("conversationId");
for await (const item of response) {
    console.log(item);
}

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conversationId:** `unknown` — The Lorikeet conversation ID
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.StreamEventsConversationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConversationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Insights
<details><summary><code>client.insights.<a href="/src/api/resources/insights/client/Client.ts">metrics</a>({ ...params }) -> Lorikeet.InsightMetrics</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Return one workspace measure by dimension or day. Requires server credentials and reporting access. Activity and SLA measures require native ticketing.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.insights.metrics({
    focusMetric: "success_rate",
    startDate: "2024-01-15T09:30:00Z",
    endDate: "2024-01-15T09:30:00Z",
    timeZone: "timeZone"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.MetricsInsightsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `InsightsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Tickets
<details><summary><code>client.tickets.<a href="/src/api/resources/tickets/client/Client.ts">export</a>({ ...params }) -> Lorikeet.ExportTicketsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Returns a page of processed tickets with their messages, CSAT, quality score, and outcome classification, for analytics and data-pipeline use. Paginate by passing the previous response's `nextCursor` back as `cursor` until `hasMore` is `false`. Authenticated with your client ID and an HMAC-SHA256 request signature.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tickets.export({
    startDate: {
        "key": "value"
    },
    endDate: {
        "key": "value"
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.ExportConversationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TicketsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Account
<details><summary><code>client.account.<a href="/src/api/resources/account/client/Client.ts">whoami</a>() -> Lorikeet.WhoamiResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Shows who the credential belongs to, which workspace it acts in and what it may do. It never returns the credential.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.account.whoami();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `AccountClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations Remote
<details><summary><code>client.conversations.remote.<a href="/src/api/resources/conversations/resources/remote/client/Client.ts">get</a>(remoteConversationId, { ...params }) -> Lorikeet.ConversationDetailsResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieve detailed information about a conversation using the external remote conversation ID
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.remote.get("remoteConversationId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**remoteConversationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.conversations.GetRemoteRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `RemoteClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations Variables
<details><summary><code>client.conversations.variables.<a href="/src/api/resources/conversations/resources/variables/client/Client.ts">get</a>(conversationId, { ...params }) -> Lorikeet.VariableValuesResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieve the variables set on a conversation.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.variables.get("conversationId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conversationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.conversations.GetVariablesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `VariablesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.variables.<a href="/src/api/resources/conversations/resources/variables/client/Client.ts">update</a>(conversationId, { ...params }) -> Lorikeet.VariableValuesResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Merge variables on a conversation. Names must be declared.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.variables.update("conversationId", {
    variables: {
        "transferId": "T-99",
        "priorityTier": "gold"
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conversationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.conversations.VariableValuesUpdateDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `VariablesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations Chat
<details><summary><code>client.conversations.chat.<a href="/src/api/resources/conversations/resources/chat/client/Client.ts">start</a>({ ...params }) -> Lorikeet.ConversationInitResponseDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.chat.start({
    customerId: "customerId",
    publicKey: "publicKey"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.ChatConversationInitDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChatClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.chat.<a href="/src/api/resources/conversations/resources/chat/client/Client.ts">get</a>({ ...params }) -> Lorikeet.ConversationMessageResponseDto | undefined</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.chat.get({
    conversationId: "conversationId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.GetChatRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChatClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.chat.<a href="/src/api/resources/conversations/resources/chat/client/Client.ts">send</a>({ ...params }) -> Lorikeet.ConversationMessageResponseDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.chat.send({
    conversationId: "conversationId",
    message: "message"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.ConversationMessageDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ChatClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations Email
<details><summary><code>client.conversations.email.<a href="/src/api/resources/conversations/resources/email/client/Client.ts">start</a>({ ...params }) -> Lorikeet.ConversationInitResponseDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.email.start({
    customerId: "customerId",
    publicKey: "publicKey"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.EmailConversationInitDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EmailClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.email.<a href="/src/api/resources/conversations/resources/email/client/Client.ts">get</a>({ ...params }) -> Lorikeet.ConversationMessageResponseDto | undefined</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.email.get({
    conversationId: "conversationId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.GetEmailRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EmailClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.email.<a href="/src/api/resources/conversations/resources/email/client/Client.ts">send</a>({ ...params }) -> Lorikeet.ConversationMessageResponseDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.email.send({
    conversationId: "conversationId",
    message: "message"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.EmailConversationMessageDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EmailClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.email.<a href="/src/api/resources/conversations/resources/email/client/Client.ts">startOutbound</a>({ ...params }) -> Lorikeet.RequestOutboundEmailResponseDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.email.startOutbound({
    email: "jane@example.com",
    channelConfigId: "channelConfigId",
    idempotencyKey: "order-A-4471-delay"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.RequestOutboundEmailRequestDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EmailClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations Voice
<details><summary><code>client.conversations.voice.<a href="/src/api/resources/conversations/resources/voice/client/Client.ts">start</a>({ ...params }) -> Lorikeet.VoiceConversationInitResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Create a conversation for an inbound voice call. This is used by telephony integrations (for example, custom SIP or SDK bridges) to register a call with Lorikeet before audio begins streaming, so that customer lookup, state, and workflow selection are primed when the call connects.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.voice.start({
    phoneNumber: "+1234567890",
    publicKey: "publicKey"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.VoiceConversationInitDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `VoiceClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.voice.<a href="/src/api/resources/conversations/resources/voice/client/Client.ts">startOutbound</a>({ ...params }) -> Lorikeet.RequestOutboundCallResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Request an outbound call. The returned conversation ID identifies an accepted request, including calls that wait for the contact policy or phone limits. A consent or do-not-contact rejection returns an error, and that call will not be placed later.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.voice.startOutbound({
    phoneNumber: "+61400000000"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.RequestOutboundCallRequestDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `VoiceClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations Sms
<details><summary><code>client.conversations.sms.<a href="/src/api/resources/conversations/resources/sms/client/Client.ts">startOutbound</a>({ ...params }) -> Lorikeet.RequestOutboundSmsResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Send an outbound SMS to a customer. Choose who runs the conversation with `agentId` or `workflowId`, and optionally supply the literal `initialMessage` to send. A conversation is always created and its ID returned, regardless of whether the customer replies.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.sms.startOutbound({
    phoneNumber: "+61400000000"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.RequestOutboundSmsRequestDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SmsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations Whatsapp
<details><summary><code>client.conversations.whatsapp.<a href="/src/api/resources/conversations/resources/whatsapp/client/Client.ts">startOutbound</a>({ ...params }) -> Lorikeet.RequestOutboundWhatsappResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Send an outbound WhatsApp message to a customer. WhatsApp requires a Twilio Content Template SID (`contentSid`) to initiate conversations outside the 24-hour customer-care session window. Inside the session window, `initialMessage` or `workflowId` may be used instead.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.whatsapp.startOutbound({
    phoneNumber: "+61400000000"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.RequestOutboundWhatsappRequestDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `WhatsappClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations Campaign
<details><summary><code>client.conversations.campaign.<a href="/src/api/resources/conversations/resources/campaign/client/Client.ts">touch</a>({ ...params }) -> Lorikeet.TriggerCampaignTouchResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Sends one outbound touch (voice or WhatsApp) under an EXTERNAL campaign and returns the conversationId to mirror the conversation off. Lorikeet runs no timers or sequencing: subscribe to the outcome webhooks to drive the next touch. Consent and do-not-contact are re-checked on every touch.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.campaign.touch({
    campaignId: {
        "key": "value"
    },
    customer: {
        phoneNumber: "+61400000000"
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.TriggerCampaignTouchRequestDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CampaignClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations TeamChat
<details><summary><code>client.conversations.teamChat.<a href="/src/api/resources/conversations/resources/teamChat/client/Client.ts">list</a>(conversationId, { ...params }) -> core.Page&lt;Lorikeet.TeamChatMessage, Lorikeet.ListTeamChatMessagesResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

The conversation's newest team chat messages, oldest first. Send nextCursor as cursor for older ones.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.conversations.teamChat.list("conversationId");
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.conversations.teamChat.list("conversationId");
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conversationId:** `unknown` — The Lorikeet conversation ID
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.conversations.ListTeamChatRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TeamChatClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.teamChat.<a href="/src/api/resources/conversations/resources/teamChat/client/Client.ts">create</a>(conversationId, { ...params }) -> Lorikeet.TeamChatMessage</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Posts a message as the signed-in teammate, or as the API key. Tag a teammate with <@user-id>: they are told, and become a watcher of the conversation.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.teamChat.create("conversationId", {
    content: "x"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conversationId:** `unknown` — The Lorikeet conversation ID
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.conversations.CreateTeamChatMessageRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TeamChatClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.teamChat.<a href="/src/api/resources/conversations/resources/teamChat/client/Client.ts">delete</a>(conversationId, messageId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes one of the caller's own messages: a teammate's, or the API key's.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.teamChat.delete("conversationId", "messageId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conversationId:** `unknown` — The Lorikeet conversation ID
    
</dd>
</dl>

<dl>
<dd>

**messageId:** `string` — The team chat message ID
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.conversations.DeleteTeamChatRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TeamChatClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.teamChat.<a href="/src/api/resources/conversations/resources/teamChat/client/Client.ts">update</a>(conversationId, messageId, { ...params }) -> Lorikeet.TeamChatMessage</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Rewrites one of the caller's own messages: a teammate's, or the API key's. Anyone it newly tags is told.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.teamChat.update("conversationId", "messageId", {
    content: "x"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conversationId:** `unknown` — The Lorikeet conversation ID
    
</dd>
</dl>

<dl>
<dd>

**messageId:** `string` — The team chat message ID
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.conversations.UpdateTeamChatMessageRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TeamChatClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.teamChat.<a href="/src/api/resources/conversations/resources/teamChat/client/Client.ts">streamEvents</a>(conversationId, { ...params }) -> core.Stream&lt;Lorikeet.StreamEventsTeamChatResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Server-sent events for a conversation's team chat: each message posted, edited or deleted. Each frame has an `id`. To resume after a disconnect, send it back as the `Last-Event-ID` header or the `lastEventId` query parameter. A `stream.reset` event means some events were missed, so list the messages again.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const response = await client.conversations.teamChat.streamEvents("conversationId");
for await (const item of response) {
    console.log(item);
}

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**conversationId:** `unknown` — The Lorikeet conversation ID
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.conversations.StreamEventsTeamChatRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TeamChatClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations Voice Web
<details><summary><code>client.conversations.voice.web.<a href="/src/api/resources/conversations/resources/voice/resources/web/client/Client.ts">start</a>({ ...params }) -> Lorikeet.VoiceWebCallCreateResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Start a voice call for an existing customer on a Voice Widget channel, to hold in your own app. Connect a LiveKit client to `wsUrl` with `token` to join the call. Requires server-to-server API credentials.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.voice.web.start({
    customerId: "customerId",
    publicKey: "publicKey"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.voice.VoiceWebCallCreateDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `WebClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations Voice Attachments
<details><summary><code>client.conversations.voice.attachments.<a href="/src/api/resources/conversations/resources/voice/resources/attachments/client/Client.ts">create</a>({ ...params }) -> Lorikeet.CreateVoiceCallAttachmentsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Share files the customer uploads during a live voice call, such as documents for a claim. The call's agent reads them the way it reads a chat's attachments, then tells the caller what it found without waiting for them to ask. Where Lorikeet has turned on files for calls, the agent first lets a caller who is speaking finish, then answers their words and the files together. The files are kept on the conversation, and the agent tells the caller about any file it could not read. Returns once the files are sent to the call's agent, which speaks next.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.voice.attachments.create({
    conversationId: "a815d57c-f0ef-402a-a315-2d7ca6347a52",
    attachments: [{
            url: "url",
            name: "name",
            type: "type"
        }]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.conversations.voice.CreateVoiceCallAttachmentsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AttachmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## CustomerGoals Enrollments
<details><summary><code>client.customerGoals.enrollments.<a href="/src/api/resources/customerGoals/resources/enrollments/client/Client.ts">list</a>(customerGoalId, { ...params }) -> core.Page&lt;Lorikeet.GoalEnrollment, Lorikeet.ListGoalEnrollmentsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the enrollments of a customer goal, open and ended. Use `nextCursor` from the response to get the next page.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.customerGoals.enrollments.list("customerGoalId", {
    cursor: "24a97d5e-9b44-46d2-a778-bd7f3cc14ef0"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.customerGoals.enrollments.list("customerGoalId", {
    cursor: "24a97d5e-9b44-46d2-a778-bd7f3cc14ef0"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**customerGoalId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customerGoals.ListEnrollmentsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EnrollmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerGoals.enrollments.<a href="/src/api/resources/customerGoals/resources/enrollments/client/Client.ts">get</a>(enrollmentId, { ...params }) -> Lorikeet.GoalEnrollment</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets one enrollment: its status, why it ended, and the case and parties it works.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerGoals.enrollments.get("enrollmentId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**enrollmentId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customerGoals.GetEnrollmentsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EnrollmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerGoals.enrollments.<a href="/src/api/resources/customerGoals/resources/enrollments/client/Client.ts">delete</a>(enrollmentId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Ends an open enrollment early, as `STOPPED`, and cancels its queued contacts. The enrollment stays on record. The customer stays in the segment of the goal, and a new reason to enroll them enrolls them again. One that already ended stays as it is.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerGoals.enrollments.delete("enrollmentId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**enrollmentId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customerGoals.DeleteEnrollmentsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EnrollmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerGoals.enrollments.<a href="/src/api/resources/customerGoals/resources/enrollments/client/Client.ts">reopen</a>(enrollmentId, { ...params }) -> Lorikeet.GoalEnrollment</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Opens an enrollment again that failed or stopped by mistake. Send `status` as `ASSIGNED` and say why in `reason`. The Concierge works it again before its unchanged deadline. An enrollment that ended at the customer’s request or by the rules of the goal cannot be reopened. Reopening must be turned on for your account.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerGoals.enrollments.reopen("enrollmentId", {
    status: "ASSIGNED",
    reason: "reason"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**enrollmentId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customerGoals.UpdateGoalEnrollmentRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EnrollmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## CustomerGoals Enrollments Parties
<details><summary><code>client.customerGoals.enrollments.parties.<a href="/src/api/resources/customerGoals/resources/enrollments/resources/parties/client/Client.ts">create</a>(enrollmentIdPathParam, { ...params }) -> Lorikeet.GoalEnrollmentPartiesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Puts people other than the customer on an open enrollment's case, such as a builder on a claim. The goal's agent contacts them to work the case, and their replies come back to it. Each is found by phone number, then email, or created. One already on the case has their role, rank and note updated.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerGoals.enrollments.parties.create("enrollmentId", {
    enrollmentId: "24a97d5e-9b44-46d2-a778-bd7f3cc14ef0",
    parties: [{
            role: "role"
        }]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**enrollmentIdPathParam:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customerGoals.enrollments.AddGoalEnrollmentPartiesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `PartiesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerGoals.enrollments.parties.<a href="/src/api/resources/customerGoals/resources/enrollments/resources/parties/client/Client.ts">delete</a>(enrollmentIdPathParam, partyIdPathParam, { ...params }) -> Lorikeet.GoalEnrollmentParty</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Takes a person off the case. Their contacts still waiting on it are cancelled. Removing one already removed changes nothing.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerGoals.enrollments.parties.delete("enrollmentId", "partyId", {
    enrollmentId: "24a97d5e-9b44-46d2-a778-bd7f3cc14ef0",
    partyId: "85898d5c-b751-4a4f-a67e-bbc05dc2d177"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**enrollmentIdPathParam:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**partyIdPathParam:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customerGoals.enrollments.RemoveGoalEnrollmentPartyRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `PartiesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## CustomerSegments Members
<details><summary><code>client.customerSegments.members.<a href="/src/api/resources/customerSegments/resources/members/client/Client.ts">list</a>(customerSegmentId, { ...params }) -> core.Page&lt;Lorikeet.CustomerSegmentMember, Lorikeet.ListCustomerSegmentMembersResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the customers in a segment. A rule segment is evaluated against current profiles and events.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.customerSegments.members.list("customerSegmentId");
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.customerSegments.members.list("customerSegmentId");
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**customerSegmentId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customerSegments.ListMembersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `MembersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerSegments.members.<a href="/src/api/resources/customerSegments/resources/members/client/Client.ts">create</a>(customerSegmentId, { ...params }) -> Lorikeet.AddCustomerSegmentMembersResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Adds up to 100 customers to a list segment. Its launched, active goals enroll them in the background, except a customer whose enrollment in the goal has ended.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerSegments.members.create("customerSegmentId", {
    customerIds: ["4cdd4f17-e076-4633-aaf7-902a4909ef93"]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**customerSegmentId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customerSegments.AddCustomerSegmentMembersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `MembersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customerSegments.members.<a href="/src/api/resources/customerSegments/resources/members/client/Client.ts">delete</a>(customerSegmentId, customerId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Removes one customer from a list segment. They leave the segment's launched goals in the background.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customerSegments.members.delete("customerSegmentId", "customerId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**customerSegmentId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**customerId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customerSegments.DeleteMembersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `MembersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Customers Profile
<details><summary><code>client.customers.profile.<a href="/src/api/resources/customers/resources/profile/client/Client.ts">listHistory</a>(id, { ...params }) -> core.Page&lt;Lorikeet.CustomerProfileHistoryEntryDto, Lorikeet.CustomerProfileHistoryResponseDto&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Returns past values of one profile key, newest first, collapsing consecutive snapshots where the key did not change.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.customers.profile.listHistory("id", {
    key: "key"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.customers.profile.listHistory("id", {
    key: "key"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**id:** `string` — The id of the customer in our system
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customers.ListHistoryProfileRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfileClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.profile.<a href="/src/api/resources/customers/resources/profile/client/Client.ts">get</a>(id, { ...params }) -> Lorikeet.GetProfileResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.profile.get("123e4567-e89b-12d3-a456-426614174000");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**id:** `string` — The id of the customer in our system
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customers.GetProfileRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfileClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.profile.<a href="/src/api/resources/customers/resources/profile/client/Client.ts">sync</a>(id, { ...params }) -> Record&lt;string, unknown&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Replaces the whole profile state from the caller-held `data`. Because this reads as a full replace rather than a merge, callers that only want to change a subset of keys, or need to know which keys were rejected, should use PATCH profile/:id instead. With `observedAt`, a key is only replaced or deleted when its stored value was not observed later than `observedAt`; otherwise the stored value is kept.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.profile.sync("123e4567-e89b-12d3-a456-426614174000", {
    data: {
        "key": "value"
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**id:** `string` — The id of the customer in our system
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customers.CustomerProfileUpdateDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfileClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.profile.<a href="/src/api/resources/customers/resources/profile/client/Client.ts">update</a>(id, { ...params }) -> Lorikeet.CustomerProfilePatchResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Applies an RFC 7396 JSON Merge Patch to the profile: a key set to null is removed, an object value merges recursively with the existing value, any other value replaces it, and keys not present in `data` are left untouched. Prefer this over PUT profile/:id, which replaces the whole state and can race a concurrent writer. With `observedAt`, a key whose stored value was observed later is rejected and reported in `rejectedKeys`, whether the patch sets it or removes it with null, so a delayed or retried request cannot undo a newer write. MEMORY-scoped keys are guarded this way even without `observedAt`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.profile.update("123e4567-e89b-12d3-a456-426614174000", {
    data: {
        "key": "value"
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**id:** `string` — The id of the customer in our system
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customers.CustomerProfilePatchDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfileClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Customers ConversationStarters
<details><summary><code>client.customers.conversationStarters.<a href="/src/api/resources/customers/resources/conversationStarters/client/Client.ts">list</a>(id, { ...params }) -> Lorikeet.ConversationStartersResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Generates short, tappable conversation-starter suggestions for this customer, written in their voice. Grounded in customer memory and recent conversations where available, falling back to general starters from business context.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.conversationStarters.list("123e4567-e89b-12d3-a456-426614174000", {
    conciergeId: "conciergeId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**id:** `string` — The id of the customer in our system
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customers.ListConversationStartersRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConversationStartersClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Customers Remote
<details><summary><code>client.customers.remote.<a href="/src/api/resources/customers/resources/remote/client/Client.ts">get</a>(remoteId, { ...params }) -> Lorikeet.CustomerResponseDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.remote.get("remoteId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**remoteId:** `string` — The remote id of the customer
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customers.GetRemoteRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `RemoteClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.remote.<a href="/src/api/resources/customers/resources/remote/client/Client.ts">update</a>(remoteIdPathParam, { ...params }) -> Lorikeet.CustomerResponseDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.remote.update("remoteId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**remoteIdPathParam:** `string` — The remote id of the customer
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customers.UpdateRemoteRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `RemoteClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Customers Erasure
<details><summary><code>client.customers.erasure.<a href="/src/api/resources/customers/resources/erasure/client/Client.ts">create</a>({ ...params }) -> Lorikeet.CustomerErasureResponseDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.erasure.create({
    confirm: true
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.customers.CustomerErasureRequestDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ErasureClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.erasure.<a href="/src/api/resources/customers/resources/erasure/client/Client.ts">get</a>(requestId, { ...params }) -> Lorikeet.CustomerErasureStatusDto</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.erasure.get("requestId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestId:** `string` — The id of the erasure request returned by POST /customer/erasure
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.customers.GetErasureRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ErasureClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Customers ProfileFields
<details><summary><code>client.customers.profileFields.<a href="/src/api/resources/customers/resources/profileFields/client/Client.ts">list</a>() -> Lorikeet.ProfileFieldListResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the field definitions available on the customer profile: subscriber-defined variables and read-only tool-backed fields. Requires the subscriber-server API client_id + HMAC principal.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.profileFields.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `ProfileFieldsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.profileFields.<a href="/src/api/resources/customers/resources/profileFields/client/Client.ts">create</a>({ ...params }) -> Lorikeet.ProfileFieldResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a subscriber-defined variable field on the customer profile. Rejects unknown fields (e.g. a captured update body). Requires the subscriber-server API client_id + HMAC principal.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.profileFields.create({
    name: "favorite_color",
    valueType: "Any"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.customers.ProfileFieldCreateRequestDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfileFieldsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.profileFields.<a href="/src/api/resources/customers/resources/profileFields/client/Client.ts">delete</a>({ ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a subscriber-defined variable field. This cannot be undone. Tool-backed fields are read-only and cannot be deleted here. Requires confirm: true, since the subscriber API signature covers only the request body and a captured update body (which also carries fieldId) would otherwise be a validly signed delete request. Requires the subscriber-server API client_id + HMAC principal.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.profileFields.delete({
    fieldId: "e63d04d0-cfd4-46ad-9186-20ee31a8563b",
    confirm: true
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.customers.ProfileFieldDeleteRequestDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfileFieldsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.customers.profileFields.<a href="/src/api/resources/customers/resources/profileFields/client/Client.ts">update</a>({ ...params }) -> Lorikeet.ProfileFieldResponseDto</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Partially updates a subscriber-defined variable field. Tool-backed fields are read-only and cannot be updated here. Requires the subscriber-server API client_id + HMAC principal.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.customers.profileFields.update({
    fieldId: "e63d04d0-cfd4-46ad-9186-20ee31a8563b"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Lorikeet.customers.ProfileFieldUpdateRequestDto` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfileFieldsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Guardrails TestRuns
<details><summary><code>client.guardrails.testRuns.<a href="/src/api/resources/guardrails/resources/testRuns/client/Client.ts">create</a>(guardrailId, { ...params }) -> Lorikeet.GuardrailTestRun</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Runs every saved test of the guardrail on its draft, or on its live version when there is no draft. Read the run with GET until `status` is not `running`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.guardrails.testRuns.create("guardrailId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**guardrailId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.guardrails.CreateTestRunsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TestRunsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.guardrails.testRuns.<a href="/src/api/resources/guardrails/resources/testRuns/client/Client.ts">get</a>(guardrailId, runId, { ...params }) -> Lorikeet.GuardrailTestRun</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets a test run with the result of each test graded so far.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.guardrails.testRuns.get("guardrailId", "runId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**guardrailId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**runId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.guardrails.GetTestRunsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TestRunsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Integrations Endpoints
<details><summary><code>client.integrations.endpoints.<a href="/src/api/resources/integrations/resources/endpoints/client/Client.ts">list</a>(integrationId, { ...params }) -> core.Page&lt;Lorikeet.IntegrationEndpointSummary, Lorikeet.ListIntegrationEndpointsResponse&gt;</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the endpoints of an integration as tools call them now. Get one to see its headers, body and draft.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
const pageableResponse = await client.integrations.endpoints.list("integrationId", {
    cursor: "2318b777-a59e-4411-aaee-7903a6bf6558"
});
for await (const item of pageableResponse) {
    console.log(item);
}

// Or you can manually iterate page-by-page
let page = await client.integrations.endpoints.list("integrationId", {
    cursor: "2318b777-a59e-4411-aaee-7903a6bf6558"
});
while (page.hasNextPage()) {
    page = await page.getNextPage();
}

// You can also access the underlying response
const response = page.response;

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**integrationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.integrations.ListEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.integrations.endpoints.<a href="/src/api/resources/integrations/resources/endpoints/client/Client.ts">create</a>(integrationId, { ...params }) -> Lorikeet.IntegrationEndpoint</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Adds a request that tools can make through the integration. It is live at once.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.integrations.endpoints.create("integrationId", {
    body: {
        type: "REST",
        endpoint: "endpoint",
        method: "GET"
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**integrationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.integrations.CreateEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.integrations.endpoints.<a href="/src/api/resources/integrations/resources/endpoints/client/Client.ts">get</a>(integrationId, endpointId, { ...params }) -> Lorikeet.IntegrationEndpoint</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets an endpoint. The response shows the draft when there is one, else the live request. Header values are redacted.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.integrations.endpoints.get("integrationId", "endpointId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**integrationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**endpointId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.integrations.GetEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.integrations.endpoints.<a href="/src/api/resources/integrations/resources/endpoints/client/Client.ts">delete</a>(integrationId, endpointId, { ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes an endpoint that no tool uses.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.integrations.endpoints.delete("integrationId", "endpointId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**integrationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**endpointId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.integrations.DeleteEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.integrations.endpoints.<a href="/src/api/resources/integrations/resources/endpoints/client/Client.ts">update</a>(integrationId, endpointId, { ...params }) -> Lorikeet.IntegrationEndpoint</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Writes changes to the endpoint's draft. Publish the endpoint to make the draft live. Headers have no draft, so a header change is live at once.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.integrations.endpoints.update("integrationId", "endpointId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**integrationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**endpointId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.integrations.UpdateIntegrationEndpointRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.integrations.endpoints.<a href="/src/api/resources/integrations/resources/endpoints/client/Client.ts">publish</a>(integrationId, endpointId, { ...params }) -> Lorikeet.IntegrationEndpoint</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Makes the endpoint's draft live, for every tool on it.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.integrations.endpoints.publish("integrationId", "endpointId", {
    note: "note"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**integrationId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**endpointId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.integrations.PublishIntegrationEndpointRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## QaChecks TestRuns
<details><summary><code>client.qaChecks.testRuns.<a href="/src/api/resources/qaChecks/resources/testRuns/client/Client.ts">create</a>(qaCheckId, { ...params }) -> Lorikeet.QaCheckTestRun</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Runs every saved test of the QA check on its draft, or on its live version when there is no draft. Read the run with GET until `status` is not `running`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.qaChecks.testRuns.create("qaCheckId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**qaCheckId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.qaChecks.CreateTestRunsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TestRunsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.qaChecks.testRuns.<a href="/src/api/resources/qaChecks/resources/testRuns/client/Client.ts">get</a>(qaCheckId, runId, { ...params }) -> Lorikeet.QaCheckTestRun</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets a test run with the result of each test graded so far.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.qaChecks.testRuns.get("qaCheckId", "runId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**qaCheckId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**runId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.qaChecks.GetTestRunsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TestRunsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Tables Rows
<details><summary><code>client.tables.rows.<a href="/src/api/resources/tables/resources/rows/client/Client.ts">list</a>(tableId, { ...params }) -> Lorikeet.ListTableRowsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Search, filter by exact column values and sort rows. Pass nextCursor as cursor to continue in the same order.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tables.rows.list("tableId", {
    cursor: "42687036-e392-447d-a5bb-75b1ec6582f8",
    sortBy: "42687036-e392-447d-a5bb-75b1ec6582f8"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**tableId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.tables.ListRowsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `RowsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tables.rows.<a href="/src/api/resources/tables/resources/rows/client/Client.ts">create</a>(tableId, { ...params }) -> Lorikeet.TableWriteResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Pass the table revision as schemaRevision. Key values by column ID. Relationships take arrays of linked IDs. Yes and No use JSON booleans.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tables.rows.create("tableId", {
    title: "title",
    values: {
        "key": "value"
    },
    schemaRevision: 1
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**tableId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.tables.CreateTableRowRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `RowsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tables.rows.<a href="/src/api/resources/tables/resources/rows/client/Client.ts">get</a>(tableId, rowId, { ...params }) -> Lorikeet.TableRow</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tables.rows.get("tableId", "rowId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**tableId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**rowId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.tables.GetRowsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `RowsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tables.rows.<a href="/src/api/resources/tables/resources/rows/client/Client.ts">delete</a>(tableId, rowId, { ...params }) -> Lorikeet.TableWriteResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Delete the row and its links at the given row and schema revisions.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tables.rows.delete("tableId", "rowId", {
    revision: 1,
    schemaRevision: 1
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**tableId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**rowId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.tables.DeleteRowsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `RowsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tables.rows.<a href="/src/api/resources/tables/resources/rows/client/Client.ts">update</a>(tableId, rowId, { ...params }) -> Lorikeet.TableWriteResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Change the title and the values you send, at the given row and schema revisions. Other cells and links stay. Null clears a cell. A relationship value replaces that column’s links.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tables.rows.update("tableId", "rowId", {
    schemaRevision: 1,
    revision: 1
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**tableId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**rowId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.tables.UpdateTableRowRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `RowsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tables.rows.<a href="/src/api/resources/tables/resources/rows/client/Client.ts">createBatch</a>(tableId, { ...params }) -> Lorikeet.CreateTableRowsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Create up to 100 rows in one request, all or none. Rows use the same shape as a single create.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tables.rows.createBatch("tableId", {
    schemaRevision: 1,
    rows: [{
            title: "title",
            values: {
                "key": "value"
            }
        }]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**tableId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.tables.CreateTableRowsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `RowsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Tools TestRuns
<details><summary><code>client.tools.testRuns.<a href="/src/api/resources/tools/resources/testRuns/client/Client.ts">create</a>(toolId, { ...params }) -> Lorikeet.ToolTestRun</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Runs every saved test of the tool on its draft and answers when they have run. Each test calls the tool's API for real, as a Concierge would.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tools.testRuns.create("toolId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**toolId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.tools.CreateTestRunsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TestRunsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.tools.testRuns.<a href="/src/api/resources/tools/resources/testRuns/client/Client.ts">get</a>(toolId, runId, { ...params }) -> Lorikeet.ToolTestRun</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Gets a test run with the result of each test.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.tools.testRuns.get("toolId", "runId");

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**toolId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**runId:** `string` 
    
</dd>
</dl>

<dl>
<dd>

**request:** `Lorikeet.tools.GetTestRunsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TestRunsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

